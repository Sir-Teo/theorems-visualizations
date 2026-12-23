// Electromagnetism, chapter 7: Magnetostatics (7.1–7.4). Views in ch07.viz.js, models in ch07a.model.shared.js.
import { cyclotronViz, driftViz, lorentzViz, workViz } from './ch07.viz.js';

const TONG = 'https://davidtong.org/pdfs/teaching/electromagnetism/electro4.pdf', DISK = 'http://kirkmcd.princeton.edu/examples/disk.pdf', MACRO = 'http://kirkmcd.princeton.edu/examples/macro.pdf', LIV = 'https://inspirehep.net/files/48b18c3bfd6d532d453cece9dfcf8245', THESIS = 'https://inspirehep.net/files/64ece30151ae48698c256b7b81e13563', PT = 'https://aip.brightspotcdn.com/PTO.v12.i10.18_1.online.pdf';

export default {
  collection: 'em', chapter: 7, title: 'Magnetostatics',
  summary: String.raw`A moving charge feels a magnetic push at right angles to its motion. It bends the path and leaves the speed alone. Steady currents make such fields: each element of a closed circuit adds a term (Biot and Savart), the field has no sources, and its circulation counts the current inside a loop. It can be written as the curl of a vector potential. Far from a small current loop only its magnetic moment matters, and that moment feels torques and precesses in an outside field.`,
  items: [
    {
      num: '7.1', kind: 'Law', name: 'Lorentz force law',
      deps: ['em-1.5', 'mech-1.6'], see: ['mech-1.18', 'mech-6.14', 'rel-5.2'], tags: ['magnetic field', 'force', 'frames of reference'], credit: 'Heaviside, 1889 (the magnetic part); Lorentz, 1895 (both parts, as a general law)',
      refs: ['Griffiths §5.1 (book not consulted)', 'Purcell ch. 6 (book not consulted)', 'Tong, Electromagnetism, §§5.3–5.4', 'Heaviside, Electrical Papers II, pp. 504–506 (the paper of 1889)', 'Lorentz 1895, Versuch einer Theorie …, §12', 'McDonald, Forces on Magnetic Dipoles, pp. 1–3', 'J. J. Thomson 1881 and Maxwell’s Treatise, Arts. 599–603 (not read; known from Heaviside and McDonald)'],
      links: { 'force and frames': TONG, 'Heaviside 1889': 'https://archive.org/download/electricalpapers02heavrich/electricalpapers02heavrich_djvu.txt', 'Lorentz 1895': 'https://archive.org/download/versucheinerthe00loregoog/versucheinerthe00loregoog_djvu.txt', 'who was first': 'http://kirkmcd.princeton.edu/examples/neutron.pdf' },
      statement: String.raw`A point charge $q$ with velocity $\mathbf v$ feels, in the fields that all other charges and currents make at its place, the force
$$\mathbf F=q\,(\mathbf E+\mathbf v\times\mathbf B).$$
All quantities belong to one inertial observer. The **electric part** $q\mathbf E$ does not depend on the motion. The **magnetic part** $q\mathbf v\times\mathbf B$ has the size $|q|vB\sin\theta$, where $\theta$ is the angle between $\mathbf v$ and $\mathbf B$. It is at right angles to both. It vanishes for a charge at rest and for motion along $\mathbf B$, and it turns round with the sign of $q$. $B$ is measured in tesla.

The law holds at any speed if force means $d\mathbf p/dt$ with $\mathbf p=\gamma m\mathbf v$ and $\gamma=1/\sqrt{1-v^2/c^2}$. The charge’s own radiation and its magnetic moment are left out.`,
      idea: String.raw`The law also says how to measure the fields. Hold a small charge still: its force gives $\mathbf E$. Let it move in several directions: what is added, always sideways, gives $\mathbf B$.

**The split belongs to the observer.** Someone who rides with the charge sees it at rest, so there is no magnetic part. But it is still pushed. For that observer there must be an electric field. For motion with speed $u$ along $x$ the fields across it mix:
$$\begin{aligned}E_y'&=\gamma_u(E_y-uB_z),\\ B_z'&=\gamma_u(B_z-uE_y/c^2).\end{aligned}$$
Here $\gamma_u=1/\sqrt{1-u^2/c^2}$. The two parts change, and so does the force, because the observers’ clocks differ. The momentum gained **per second of the charge’s own clock** across the motion is the same for all. So electric and magnetic force are two views of one thing.`,
      caption: String.raw`**The two parts:** turn the velocity. The blue arrow is longest across B and disappears along it; the red one never cares. The grey disc is at right angles to the velocity: the blue arrow always lies in it, and the small square marks the right angle. Change the sign of the charge. **Follow the flight:** move the moment along the path. Without an electric field the push keeps its size; with one, the magnetic part follows the speed and the direction. Point the electric field along B and only the motion along B speeds up. **Change the observer:** ride with the charge and the blue part is gone, yet the push remains. Then set the electric field in the laboratory to the negative of the charge’s speed: the parts cancel, for everyone.`,
      scope: String.raw`The fields are given and uniform; the ion does not act back on their sources. In the first two pictures it has the mass of a proton and moves far below the speed of light. Dragging turns the scene. Arrows show directions. The force arrows share one scale, which changes with the setting; the velocity and the two fields (small arrows in the corner) have scales of their own. The plots carry the numbers.

In the third picture the field points into the page, the charge is positive and everything moves along one line. Forces are in units of $qcB$, with $B$ the field in the laboratory. The transformation of the fields is taken from Tong’s notes, §5.3, and proved in rel-5.2.

**Credit.** Heaviside printed the magnetic part for a moving charge in 1889, and wrote that it was double the result of J. J. Thomson (1881). Lorentz joined both parts in 1895 and raised them to a general law, in the units and field quantities of that time. McDonald reports that Maxwell had already discussed such a law but hardly used it, and that Heaviside is generally considered the first to give it for charges. So "discovered by Lorentz in 1895" is too simple.`,
      viz: lorentzViz,
    },
    {
      num: '7.2', kind: 'Model', name: 'Cyclotron motion',
      deps: ['em-7.1', 'mech-1.18'], see: ['rel-4.14', 'mech-12.20', 'cm-2.10'], tags: ['cyclotron', 'resonance', 'accelerators'], credit: 'Lawrence & Livingston, 1931 (a working resonance machine); earlier proposals by Gabor, Flegler, Steenbeck and Szilard',
      refs: ['Griffiths §5.1 (book not consulted)', 'Purcell ch. 6 (book not consulted)', 'Tong, Electromagnetism, §5.4.2', 'Livingston 1931, The Production of High Velocity Hydrogen Ions (thesis)', 'Livingston 1959, Physics Today 12(10), p. 18 ff.', 'Livingston 1975, The History of the Cyclotron', 'Lawrence 1951, The Evolution of the Cyclotron (Nobel lecture)', 'Craddock 2010, Eighty Years of Cyclotrons', 'Lawrence & Livingston 1932, Phys. Rev. 40, 19 (not read)'],
      links: { 'relativistic circles': TONG, 'Livingston’s thesis 1931': THESIS, 'Livingston 1959': PT, 'Livingston’s history 1975': LIV, 'Nobel lecture': 'https://www.nobelprize.org/uploads/2018/06/lawrence-lecture.pdf', 'eighty years of cyclotrons': 'https://proceedings.jacow.org/Cyclotrons2010/papers/mom1cio02.pdf' },
      statement: String.raw`A charge $q$ of mass $m$ in a uniform, constant magnetic field, with no electric field and no loss by radiation, moves on a **helix**. Along $\mathbf B$ it keeps its velocity. Across $\mathbf B$ it runs round a circle:
$$r=\frac{\gamma m v_\perp}{|q|B},\qquad T=\frac{2\pi\gamma m}{|q|B}.$$
$v_\perp$ is the speed across $\mathbf B$, and $\gamma=1/\sqrt{1-v^2/c^2}$ is constant on the path because the speed is (7.3). For $v\ll c$, $\gamma\approx1$ and the period does **not** depend on the speed: a faster charge has a larger circle to run. That is why a voltage of one fixed frequency can push slow ions again and again. The rule is an approximation: at 1.22 MeV a proton’s period is longer by 0.13%.`,
      idea: String.raw`The force has the constant size $|q|v_\perp B$ and always points sideways. The momentum $\gamma m v_\perp$ therefore turns at the steady rate $|q|B/\gamma m$. The speed appears only inside $\gamma$. Motion along $\mathbf B$ feels no force, so the circle is pulled out into a helix, with the same period.

**The machine.** Two hollow electrodes share a radio voltage. Inside them there is no electric field, and the ion turns half a circle. If the voltage has changed sign when it comes back to the gap, it is pushed forward again. Many small pushes add up:
$$E\approx\frac m2\Bigl(\frac{2\pi rc}{\lambda}\Bigr)^{2}$$
for radius $r$ and wavelength $\lambda$, as long as $v\ll c$. The voltage is not in the formula. It decides only how many turns are needed, and so how exactly the field must be tuned: a small error in every half turn adds up.`,
      caption: String.raw`**Fast against slow:** both start together. Raise the speed and see the fast one fall behind. Electrons and protons turn opposite ways. Tilt the velocity: the circle becomes a helix, the period stays. The green points are timed on computed orbits. **Tune a small cyclotron:** it has the collector radius of the first one, 4.5 cm. Change the field by one per cent: the ion falls out of step. Lower the voltage and the peak gets narrower. The button for the first run sets 160 V, the lowest voltage with which Livingston still saw the peak: the model then needs 82 pushes, and Livingston’s own factor was 82. There is a second peak at a third of the field: the ion then turns so slowly that the voltage swings three times per turn. **The first machines:** choose a run. Runs 1 to 4 lie near the line, run 5 far from it. Change its radius until it fits, then try protons.`,
      scope: String.raw`The machine is a sketch: a gap without width, no electric field inside, no motion along $\mathbf B$, a perfectly uniform field. The ion starts at rest in the middle, starts between 80° before and after the peak are tried, and the count stops after 500 turns. So the shape of the peak is the model’s. Real ones used focusing.

**The small machine (runs 1 and 2)** is taken from Livingston’s thesis of April 1931. It gives 4.50 cm from the centre to the collector, and 76 m, 5200 gauss, 160 volts and 13,000 volts for the first run. The final energies were calculated from this radius, not measured, and because the collector slit was wide the thesis puts their error at "probably not less than 10 %". The magnet scale was good to about 2%; the model is in step at 0.518 T, and at 160 V an ion that starts at the peak is already lost at 0.520 T. The shortest wavelength in the thesis is 31.0 m at 12,700 gauss, with ions of "nearly 80,000 volt-electrons"; the formula gives 78 keV. The history of 1975 has rounder figures, 30 m, 13,000 gauss and 80 keV. In this model 30 m asks for 1.311 T, and at 1.300 T and 1000 V no ion arrives. The peak voltage of the larger magnet’s run is about 1 kV in 1975, but "of the order of 2000 volts" in the thesis.

**The date.** The history of 1975 gives 2 January 1931 to the 13 keV result, Livingston’s article of 1959 gives the same day to the 80 keV result. We found no date in the thesis.

**The larger machine (runs 3 to 5)** comes from a chronology that Livingston had from E. M. McMillan, printed in 1959 and again in 1975. Livingston added that earlier notebooks seemed to be lost. How the energies were found is not said. The formula gives 1.21 and 1.43 MeV against the stated 1.24 and 1.58. The run of 28 September 1932 (25.4 cm, 25.8 m, 2.6 MeV) does **not** fit: the formula gives 3.6 MeV, and 2.6 MeV would need 21.6 cm. We do not know which number is wrong. Livingston tells that the collector was sometimes set at too large a radius and had to be moved back in, but does not connect this with that day.

Lawrence’s lecture speaks of 80,000-volt protons where Livingston has hydrogen-molecule ions. Protons of 1.22 MeV came in January 1932, with the collector at 11.5 cm. That asks for 1.39 T and 21 MHz, slightly above the 20 MHz that Livingston gives as the oscillator’s limit.

**Credit.** Craddock lists earlier ideas (Gabor 1924, Flegler 1926, Steenbeck 1927) and Szilard’s patent of 1929, and gives Lawrence the credit for making it work. Lawrence named a paper by Wideröe as the spark, and admitted to not having read it carefully. What happens when $\gamma$ grows is the subject of rel-4.14; the magnetic bottle is in mech-12.20.`,
      viz: cyclotronViz,
    },
    {
      num: '7.3', kind: 'Theorem', name: 'Magnetic forces do no work',
      deps: ['em-7.1', 'mech-3.1'], see: ['mech-3.2', 'mech-12.20', 'em-6.4'], tags: ['work', 'energy', 'numerical integration'],
      refs: ['Griffiths §5.1 (not consulted; the view is given as McDonald reports it)', 'Tong, Electromagnetism, §5.4', 'McDonald, Magnetic Forces Can Do Work (2011, updated 2022)', 'McDonald, Macroscopic Magnetic Forces Can Do Work (2023)', 'Boris 1970, the scheme for moving charges in computed fields (not read; the property used here is shown in the text)'],
      links: { 'energy and force': TONG, 'a charged disk': DISK, 'forces on currents': MACRO },
      statement: String.raw`The magnetic part $\mathbf F_B=q\,\mathbf v\times\mathbf B$ of the force on a **point charge** has zero power at every moment:
$$\mathbf F_B\cdot\mathbf v=q\,(\mathbf v\times\mathbf B)\cdot\mathbf v=0.$$
So if no other force acts, a charge in any static magnetic field, however tangled, keeps its speed for ever. Only the direction changes. With an electric field the energy changes at the rate $q\,\mathbf E\cdot\mathbf v$, and by nothing else.

Conditions: $\mathbf E=0$ for this observer, and no force on a magnetic moment of the particle. A magnetic field that changes in time brings an electric field with it, and that one does work. The theorem does **not** say that a magnet cannot lift anything.`,
      idea: String.raw`A cross product is at right angles to both of its factors. A push at right angles to the motion turns it and does not lengthen it. This also holds near the speed of light: $d(\gamma mc^2)/dt=\mathbf F\cdot\mathbf v$.

**Then who lifts the rod?** The moving charges in it have two velocities: along the wire and upwards with the rod. The magnetic push on the first points up. The push on the second points back along the wire, against the current. With current $I$, length $L$ and speed $w$ they have the powers
$$+ILB\,w\quad\text{and}\quad-ILB\,w.$$
The field takes from the current exactly what it gives to the rod. The battery must push the current on, and pays:
$$VI=RI^2+mgw+\frac{d}{dt}\Bigl(\frac{mw^2}{2}\Bigr).$$`,
      caption: String.raw`**A tangled field:** try several starts and make the field stronger. The direction swings, the blue line stays flat. Add an electric field: now the energy moves, and the green dashes, start plus electric work, cover it. **A law broken by arithmetic?** The speed grows in one recipe and shrinks a little in another. Take more steps per turn: the change shrinks (at 400 steps Euler’s recipe still gains about 10% per turn), so it belongs to the recipe. **A current lifts a rod:** move the time and follow the battery’s energy into heat, height and motion. Then compare the two blue bars. Lower the battery voltage until the rod stays down.`,
      scope: String.raw`The tangled field is a formula: three crossed waves, 1 m long. It has no sources, but it needs currents all through the space. The proton flies far below the speed of light. Its path comes from the Boris recipe, named after J. P. Boris: half of the electric push, then an exact rotation of the velocity about the magnetic field, then the other half. A rotation keeps the length, whatever the step. That is why the line is so flat: the picture shows the law, the cross product proves it. With an electric field the recipe also keeps the sum of energy and work exactly, at any step size. So that agreement shows the law too and does not test the path.

The path was tested separately. It has 3600 steps, each made of three Boris steps so that their main errors cancel. With four times as many steps the printed energies change by less than 0.1 eV. The flight is kept short, 30 µs, for this reason: in such a field small errors grow fast, and after 60 µs the energies in strong fields still changed with the step. The slider’s value is the strength of one wave; the field itself varies from place to place.

The rod: 20 cm long, 0.1 Ω in the whole circuit, no friction, no self-inductance, and a field from outside that the current does not change.

**What is disputed is the word "work".** McDonald holds that the force $\mathbf J\times\mathbf B$ on a current, and the force on a permanent magnet, do work in the ordinary mechanical sense, because the body moves along the force. Griffiths, as McDonald reports, would say that a force does work only if it is the source of the energy, and that is the battery. Wald, also as reported there, says that the fields give energy to matter at the rate $\mathbf J\cdot\mathbf E$, without $\mathbf B$. In the lifted rod the energy account is the same for all three. For permanent magnets the energy comes from the field; no battery is needed and the statement about point charges does not apply.`,
      viz: workViz,
    },
    {
      num: '7.4', kind: 'Model', name: 'Crossed fields: E × B drift',
      deps: ['em-7.2'], see: ['rel-5.6', 'mech-1.18', 'cm-2.5'], tags: ['drift', 'velocity selector', 'electron'], credit: 'J. J. Thomson, 1897 (balanced deflections of cathode rays)',
      refs: ['Griffiths §5.1 (book not consulted)', 'Tong, Electromagnetism, §5.4.2', 'J. J. Thomson 1897, Cathode Rays, Phil. Mag. 44, 293 (read in a transcription)', 'CODATA 2022 (electron mass, elementary charge)'],
      links: { 'constant fields': TONG, 'Thomson 1897': 'https://web.lemoyne.edu/~giunta/thomson1897.html', constants: 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt' },
      statement: String.raw`Let $\mathbf E$ and $\mathbf B$ be uniform, constant and at right angles, with $E<cB$. Then every charge, whatever its sign, mass and starting velocity, has across $\mathbf B$ the same mean velocity
$$\mathbf v_d=\frac{\mathbf E\times\mathbf B}{B^2},\qquad v_d=\frac EB,$$
taken over whole cycles. Its momentum along $\mathbf B$ stays as it was; that motion is separate and is added. The size of the loops and the sense of turning do depend on charge, mass and start.

A charge that starts with exactly $\mathbf v_d$ flies straight, since $\mathbf E+\mathbf v_d\times\mathbf B=0$. With a slit behind the fields this selects a **speed**.

For $E\ge cB$ there is no such drift: the charge gains energy without limit.`,
      idea: String.raw`Look from a frame that moves with $\mathbf v_d$. There the electric field is zero, and the charge only circles (7.2). Seen from outside, the circle is carried along. Such a frame exists only if $v_d<c$, that is $E<cB$. For $E>cB$ another frame has no magnetic field, and there the charge is simply driven on.

In pictures: the electric field speeds the charge up on one side of its loop, so the curve is wider there than on the other. The leftover is a sideways step. An opposite charge turns the other way and is also sped up on the other side: the step is the same.

**Thomson’s use.** Equal deflections by $E$ and by $B$ over the same length $l$ give the speed first, then the ratio of mass to charge:
$$v=\frac EB,\qquad\frac me=\frac{B^2l}{E\,\theta},$$
with $\theta$ the small angle of deflection.`,
      caption: String.raw`**The common drift:** change both masses. The loops change, the slope of the dashed line does not. Set the starting speed to 100 km/s: both fly straight. **Turn up E:** near $E=cB$ the cycles get long and Newton’s dashed path goes wrong. Pass 1 and the charge never returns. **A slit picks a speed:** a longer plate or a narrower slit lets fewer speeds through. Change to protons: the same speed goes straight, but they bend so little that nearly all pass. **Thomson’s table:** the same balance, with measured deflections, gave Thomson $m/e$. Lower the field that really acts: at about 66% the mean reaches the electron’s value of today.`,
      scope: String.raw`Fields that are uniform and end sharply; single charges without collisions or fields of their own. In the first picture the speeds are far below that of light and Newton’s law is used; the other two are exact with $\gamma$. "Turn up E" shows a positive charge released at rest. At 0.01 T the limit $E=cB$ is 3.0 MV/m.

Since both signs drift alike, the drift carries no current in a neutral plasma with equal charges of both kinds. The Hall effect (7.5) is a different case, because the edges of the strip add a field.

In the slit picture, charges that would hit a plate on the way are not stopped, and speeds outside 0.2 to 3 times $E/B$, or above 0.95 c, are not searched.

**Thomson’s numbers** come from a web transcription, not from a scan of the page. The printed $m/e$ differ from Thomson’s own formula by up to about 8%, and one speed (run 4: 2.5 printed, 2.38 computed) by 5%. The mean printed $m/e$, 1.29 × 10⁻⁷ g per electromagnetic unit, is a little more than twice today’s 0.569. Thomson named one reason: the coils’ field outside the plates points the other way and was left out, which makes $m/e$ too large and $v$ too small. How much of the gap this explains is not known; the slider shows only what would be needed. The main result was different: Thomson found that the value did not depend on the gas, and that it was about a thousand times smaller than for the hydrogen ion.`,
      viz: driftViz,
    },
  ],
};
