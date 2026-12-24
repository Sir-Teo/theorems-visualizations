// Aerodynamics, chapter 8, part b: 8.4 to 8.6. Views in ch08b.viz.js, models in ch08b.model.shared.js, data in ch08b.data.shared.js.
import { stagingViz, splitViz, turnViz } from './ch08b.viz.js';

const MIT = 'https://ocw.mit.edu/courses/16-512-rocket-propulsion-fall-2005/e49a0b602e0e2a7828ba86be8a8fba07_lecture_32.pdf', A11 = 'https://ibiblio.org/apollo/Documents/lvfea-AS506-Apollo11.pdf';
const CURTIS = 'Curtis ch. 11 (syllabus guide; not read for this page)', L32 = 'Martinez-Sanchez 2005, MIT 16.512 Rocket Propulsion, Lecture 32', FER = 'NASA MSFC 1969, Saturn V Flight Evaluation Report AS-506, Apollo 11';

export default {
  collection: 'aero', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Method', name: 'Staging',
      deps: ['aero-8.2'], see: ['mech-2.7', 'tech-10.7'], tags: ['rocket', 'stages', 'payload'], credit: 'Patented by Goddard in 1914 (US 1,102,653) and set out in the paper of 1919 as “primary and secondary” rockets; worked out for trains of rockets by Tsiolkovsky, 1929; NASA Glenn credits a “step rocket” to Johann Schmidlap, 16th century',
      refs: [CURTIS, 'Anderson ch. 9 (syllabus guide; not read for this page)', `${L32}, p. 9`, 'Tsiolkovsky 1929, Cosmic Rocket Trains (NASA TT F-243, pp. 249–258)', 'Goddard 1919, A Method of Reaching Extreme Altitudes (pp. 89–90 of the NASA reprint)', 'Goddard, Rocket Apparatus, US Patent 1,102,653, filed 1 October 1913, patented 7 July 1914 (text and claims)', 'FAA, Rockets and Launch Vehicles, table 4.2.1-11', `${FER}, tables 20-1 to 20-7`],
      links: { 'staging in lecture notes': MIT, 'rocket trains, 1929': 'https://www.tsiolkovsky.org/wp-content/uploads/2021/10/286-tsiolkovsky-works-on-rocket-technology-nasa-technical-translation-english-1947.pdf', 'Goddard’s paper, reprinted': 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/Tsiolkovsky,%20Exploration%20of%20the%20Universe%20with%20Reaction%20Machines%201898.pdf', 'Goddard’s patent, 1914': 'https://patents.google.com/patent/US1102653A/en', 'textbook example': 'https://www.faa.gov/sites/faa.gov/files/about/office_org/headquarters_offices/avs/III.4.2.1_Rockets_and_Launch_Vehicles.pdf', 'Apollo 11 masses': A11, 'the 16th century': 'https://www.grc.nasa.gov/WWW/K-12/TRC/Rockets/history_of_rockets.html' },
      statement: String.raw`Burn the stages of a rocket one after the other, and drop each when it is empty. Without gravity and air, stage $i$ adds the speed that the rocket equation gives for its own burn:
$$\Delta v=\sum_i c_i\ln\frac{m_{0,i}}{m_{f,i}}.$$
Here $c_i$ is the exhaust speed. The masses $m_{0,i}$ and $m_{f,i}$, before and after the burn, count **everything still on board**, with all the stages above.

Call $n$ stages **similar** if they share the same $c$, the same structure share $\varepsilon$ = structure/(structure + propellant), and the same ratio of mass above the stage to mass at its ignition. If the payload is the share $P$ of the start mass, then
$$\Delta v=n\,c\,\ln\frac{1}{\varepsilon+(1-\varepsilon)P^{1/n}}.$$
This grows with $n$, but stays below
$$c\,(1-\varepsilon)\ln(1/P).$$
If the empty stages are kept, all $n$ give only what one stage gives.`,
      idea: String.raw`A rocket gains speed by burning a share of what it weighs *now*. Near the end of a long burn a single stage is mostly empty tank, so its last propellant pushes dead weight. Drop the tank, and the next propellant pushes a small rocket again.

Take $c=3{,}500$ m/s, $\varepsilon=10\%$ and a payload of 1%. One stage reaches 7,757 m/s, two reach 11,625, three 12,857. No number of stages passes 14,506. The second stage brings most of the gain. Staging does not remove the logarithm; it removes the dead weight inside it.

The same gain can be taken as payload. A textbook of the US aviation authority compares two rockets for 8,000 m/s. With one stage, 84 kg of payload need 1,834 kg at the start. With two, 175 kg need 1,955 kg, although the two stages hold 30 kg more structure. From the masses we get ideal speeds of 8,017 and 8,012 m/s, so the comparison is fair.

Each added stage also needs its own engines and joints. If that makes the structure heavier, there is a best number of stages.`,
      caption: String.raw`**Burn a stack:** three stages, 60% through. The first is gone. Move on to 100%: each stage adds the same speed, though each holds far less propellant than the one before. Now keep the empty stages. Red, dead structure is then over 90% of what is left, and the end speed drops to that of a single stage. Change the number of stages: that end speed stays. **How many stages?** The dots climb towards the solid line and never pass it. Move the speed needed from 5,000 to 9,300 m/s: one stage is no longer enough. Then set the extra structure for each added stage to 10%: beyond six stages the speed falls. **Two real cases:** first Apollo 11. Keep its second stage. Then drop it again and keep the first: which costs more? Then the train: equal rockets, not similar stages, so the formula with $P^{1/n}$ does not apply. Each one adds less than the last.`,
      scope: String.raw`**What is left out.** Speeds here are ideal, without losses to gravity and air. The upper stage also needs enough thrust to carry its load, which the formula does not ask. Boosters that burn beside the main stage do not obey the simple sum. The rule for extra structure is ours: with $x$ percent, the structure share is multiplied by $1+x(n-1)/100$. Real penalties depend on the design.

**Two meanings of $\varepsilon$.** Here it is structure/(structure + propellant). The MIT notes divide the structure by the whole mass at ignition, payload and upper stages included. The same number then describes another rocket.

**Apollo 11.** Masses are from NASA’s flight report. The exhaust speeds are means; for the first stage we took the mean of a curve read from a figure. Two parts, 8.0 t together, fell off during the second stage’s burn; how much propellant had been used by then is our estimate. When a stage is kept, everything lost between two burns is kept, a few tonnes of joints and residuals included. The third stage burned twice, first into orbit and then towards the Moon. A rocket that kept its first stage would not have had the thrust to fly this way: the numbers show only the cost in mass.

**The train of 1929.** Every rocket holds propellant three times its other mass; the front one pulls, then leaves. In the printed table the step for the third rocket is 0.262, but $\ln(12/9)=0.288$. We show his numbers and the recomputed ones. He noted himself that “a large number of rockets is not particularly advantageous”.

**Who was first?** Claims go back further than the names above. We did not read their sources, and NASA Glenn gives none for Schmidlap.`,
      viz: stagingViz,
    },
    {
      num: '8.5', kind: 'Theorem', name: 'Optimal staging',
      deps: ['aero-8.4', 'vcalc-2.14'], see: ['energy-8.8', 'opt-1.9'], tags: ['rocket', 'optimization', 'Lagrange multiplier'], credit: 'F. J. Malina & M. Summerfield, 1947 (equal stages, as credited in a note of 1958); Vertregt, 1956; Goldsmith, 1957; Schurmann, 1957',
      refs: [CURTIS, `${L32}, pp. 9–10`, 'Bird 1969, NASA TR R-297 (introduction)', 'A note on optimum staging, 1958, Jet Propulsion 28 (last page only)', 'Malina & Summerfield 1947, Vertregt 1956, Goldsmith 1957, Schurmann 1957 (not read; known from that note)', `${FER}, tables 20-1 to 20-7`],
      links: { 'derivation in lecture notes': MIT, 'the note of 1958 (last page)': 'https://web.stanford.edu/~cantwell/AA283_Course_Material/AA283_Resources/References/Bryson_and_Ross_Optimum_Rocket_Trajectories_With_Aerodynamic_Drag.pdf', 'size, thrust and path together': 'https://ntrs.nasa.gov/citations/19690006042', 'Apollo 11 masses': A11 },
      statement: String.raw`A rocket must gain $\Delta v$. Its stages burn one after the other and are dropped when empty. Stage $i$ has a constant exhaust speed $c_i$ and a structure share $\varepsilon_i$ = structure/(structure + propellant) that does not depend on its size. If it adds $v_i\ge0$, with $\sum v_i=\Delta v$, the payload share is
$$P=\prod_i\frac{e^{-v_i/c_i}-\varepsilon_i}{1-\varepsilon_i}.$$
A payload is possible only if
$$\Delta v<\sum_i c_i\ln(1/\varepsilon_i).$$
Then there is exactly one best split. If it uses every stage, one number $a<0$, the **multiplier**, is the same for all of them:
$$v_i=c_i\ln\frac{1+1/(a c_i)}{\varepsilon_i},$$
with $a$ fixed by $\sum v_i=\Delta v$. If this gives some $v_i<0$, the best rocket leaves out one stage or more.

If all stages have the same $c$ and $\varepsilon$, the even split is best for every $\Delta v$.`,
      idea: String.raw`Ask each stage: “If you had to give 1 m/s more, what share of the payload would it cost?” If one stage asks less than another, move speed to it, and the payload grows. At the best split all prices are equal, and that common price is the multiplier: $a=\partial\ln P/\partial v_i$.

**Why there is only one best.** Each stage adds a term $\ln(e^{-v/c}-\varepsilon)$ to $\ln P$. Its second derivative is
$$-\frac{\varepsilon}{c^2}\,\frac{e^{-v/c}}{(e^{-v/c}-\varepsilon)^2}<0.$$
So each stage’s price rises with every m/s it takes on, and the sum has a single top on the allowed splits.

If that top lies at an edge, a stage gets nothing. Then its price at zero is at least as high as the price of the others, and it stays out.

**What the multiplier says.** It is also the price of the whole task, once the split is solved again. For two equal stages with $c=3{,}400$ m/s and $\varepsilon=10\%$ at 9,300 m/s, $a=-0.484$ per km/s. So 100 m/s more cost about 4.7% of the payload.`,
      caption: String.raw`**Two stages:** the default gives the second stage the faster exhaust, and the even split is not the best. Move the part of stage 1 down until the two prices in the second plot cross, or press the button. The top is flat: 300 m/s beside it costs only about 0.5% of the payload. Choose *unequal, best split even*: the stages differ, and yet at 9,300 m/s half and half is best. Change the speed needed, and the best split leaves the middle. Then choose *poor second stage* and lower the speed to 3,000 m/s. The formula’s top now lies outside the allowed splits, and one stage does it all. **Three stages:** drag the gold point over the map, or use the sliders. With rounded Apollo 11 values the split that was flown is not the top. With *fast upper stages* the best rocket has no first stage. **The price of speed:** the slope of the solid curve is the multiplier. Choose *faster second stage* and move the speed needed: below about 5,500 m/s stage 1 is left out.`,
      scope: String.raw`**What the model does not know.** It has no thrust, no gravity and no air. That is why it can delete a first stage. Real first stages must lift the whole stack in dense air, where engines made for vacuum lose thrust. Nor does it know that small stages carry relatively more structure. So “not the top” is no verdict on a real rocket.

**Apollo 11.** The exhaust speeds (2,877, 4,165 and 4,204 m/s) and structure shares (7.5, 9.1 and 13.1%) are rounded from NASA’s flight report. The ideal speeds that the real masses give are 3,608, 4,623 and 4,030 m/s. In this model that split would carry 1.73% of the start mass, and the best split 1.98%. The spacecraft was 1.58%: the model leaves out joints, the instrument unit and other dead mass. The case *fast upper stages* is an invented one.

**The search** tries every split on a grid, without the formula. It confirms the algebra, not the design.

**Even splits.** Equal $c$ and $\varepsilon$ are enough for an even split, not necessary. The case with $c$ = 3,000 and 4,300 m/s and $\varepsilon$ = 8 and 19.17% shows it, at one value of $\Delta v$.

**Two meanings of $\varepsilon$.** The MIT notes divide the structure by the whole mass at ignition. The formula for the split looks the same, but the same number describes another rocket. Their multiplier is negative too.

**History.** The credit to Malina and Summerfield comes from a note of 1958, of which we had the last page only. We did not read the four papers. NASA’s report of 1969 by Bird optimises sizes, thrust and flight path together, for two stages to a low orbit.`,
      viz: splitViz,
    },
    {
      num: '8.6', kind: 'Model', name: 'The gravity turn',
      deps: ['aero-8.3'], see: ['mech-2.7', 'astro-1.1'], tags: ['rocket', 'launch', 'trajectory'],
      refs: [CURTIS, `${L32}, pp. 2–4`, 'Dukeman & Hill 2008, Rapid Trajectory Optimization for the Ares I Launch Vehicle (abstract)', 'Why do launch trajectories end downwards, arXiv:1706.01044 (§2.4 and §3)', `${FER} (event table and p. 11-2)`, 'Culler & Fried 1957 (not read)'],
      links: { 'the turn in lecture notes': MIT, 'a launcher held to a gravity turn': 'https://ntrs.nasa.gov/citations/20080048217', 'the best path above the air': 'https://arxiv.org/pdf/1706.01044', 'how Apollo 11 climbed': A11 },
      statement: String.raw`Keep the thrust $F$ exactly along the velocity, with no lift. Then only gravity bends the path. Over a round Earth that does not turn, a rocket of mass $m$ with speed $v$, drag $D$ and path angle $\gamma$ above the horizontal, at distance $r$ from the Earth’s centre, obeys
$$\begin{aligned}\dot v&=\frac{F-D}{m}-g\sin\gamma,\\ v\,\dot\gamma&=-\Big(g-\frac{v^2}{r}\Big)\cos\gamma.\end{aligned}$$
A path that is exactly vertical never bends, since $\cos90°=0$. So the rocket is tilted a little early in the climb: the **kick**.

**A case solved exactly.** Flat Earth, constant $g$, no air, thrust held at $n>1$ times the weight. Started almost vertically at low speed, the path is level when the speed is $v$, and its height is $h$, with
$$\begin{aligned}\frac{\text{gravity loss}}{v}&=\frac1{n^2-1},\\[4pt] h&=\frac{v^2}{4g\,(n^2-1)}.\end{aligned}$$`,
      idea: String.raw`Split the weight into two parts. The part along the path, $g\sin\gamma$, takes speed: that is the gravity loss. The part across the path, $g\cos\gamma$, turns the velocity. The turn costs no sideways thrust, and the rocket flies nose first, so air bends it little. A NASA study of the launcher Ares I held its first stage to a gravity turn for this reason. Only two numbers were then left to choose: how fast to pitch over, and in which direction to fly.

The bending is $g\cos\gamma/v$, so it is strong while the rocket is slow. A kick is felt most when it comes early. The same angle at another speed is another flight.

In the solved case, put $G=\tan\frac{90°-\gamma}2$. Then
$$v=C\,G^{\,n-1}(1+G^2),$$
where the kick fixes the constant $C$. The path is level at $G=1$, with $v=2C$. All these paths have the same shape for a given $n$; only the size differs. So **speed and height cannot be chosen separately** by the kick alone. A second control is needed: the thrust, or the moment of cutoff.`,
      caption: String.raw`**Reach an orbit:** the default kick gives an orbit, but a long one, from 241 to 4,156 km. Lower the kick to 2°: the rocket goes too high, too steeply, and falls back. Raise it to 5°: it dives back into the air. No kick gives a round orbit. Now set 4.25° and burn only 94% of the second stage’s propellant: 184 to 255 km. The last map shows how small that target is. Last, kick at 60 m/s with the same 4.25°: it hits the ground. **One family of paths:** the blue dots are computed step by step from the forces, and they fall on the formula. Watch the weight split into its two parts. Raise $n$ to 3: the level point comes down from 517 to 194 km. Then switch on the round Earth. At this speed the path is not level even at 11,000 m/s. Lower the speed to 2,000 m/s, and the formula is nearly right again.`,
      scope: String.raw`**The rocket of the first mode is invented.** Start mass 500 t. First stage: 375 t of propellant, 25 t dry, exhaust speed 2,900 m/s, thrust 1.4 times the start weight. Second stage: 84 t of propellant, 6 t dry, 3,400 m/s. Payload 10 t. Drag area $C_DA$ = 3.23 m². Air: 1.225 kg/m³ at the ground, falling by a factor $e$ every 7.2 km. The Earth is round and does not turn; the thrust does not grow with height. The tilt happens at once. The second stage lights as soon as the first is dropped. If propellant is left at cutoff, it stays on board.

We call it an orbit if the lowest point of the free path is above 100 km. Real satellites that low come down soon. The path after cutoff is drawn without air, down to the ground. In the map, heights between computed kicks lie on straight lines; the words use the full computation.

**The second mode** starts at 50 m/s. The rule $1/(n^2-1)$ is for a start from very low speed, so at small final speeds the computed loss is lower. A run over the round Earth ends when level or at 11,000 m/s. Constant thrust acceleration means an engine that is throttled down as the rocket gets lighter.

**Real launches do more.** Apollo 11 followed a timed tilt programme from 13.2 to 160 s, and then steered by computer from 204.1 s. Near the largest air pressure its nose was still up to 1.6° off the airflow in pitch and 1.4° in yaw.

**Is it the cheapest climb?** The MIT notes call it the most economical way of *turning*, since sideways thrust adds no energy of flight. That does not make it the best ascent. Above the air the best path steers off the velocity: in one worked upper-stage case (arXiv:1706.01044) steering costs 25–37 m/s and gravity 545–558 m/s.

We did not find out who named the manoeuvre.`,
      viz: turnViz,
    },
  ],
};
