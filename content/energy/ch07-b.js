// Energy Systems, chapter 7, part b: 7.4 to 7.6. Views in ch07b.viz.js, models in ch07b.model.shared.js, grid data in ch07b.data.shared.js.
import { lineViz, gridViz, voltViz } from './ch07b.viz.js';

const LINES = 'https://home.engineering.iastate.edu/jdm/ee552/Transmission.pdf';
const DCNOTES = 'https://www.engineering.iastate.edu/~jdm/ee553/DCPowerFlowEquations.pdf';
const UCTE = 'https://eepublicdownloads.entsoe.eu/clean-documents/pre2015/publications/ce/otherreports/20040427_UCTE_IC_Final_report.pdf';
const TASK = 'https://www.energy.gov/sites/prod/files/oeprod/DocumentsandMedia/BlackoutFinal-Web.pdf';
const FERC = 'https://www.ferc.gov/sites/default/files/2020-04/20050310144430-02-04-05-reactive-power.pdf';
const IBERIA = 'https://eepublicdownloads.blob.core.windows.net/public-cdn-container/clean-documents/Publications/2025/iberian-blackout/Final%20Report%20on%20the%20Grid%20Incident%20in%20Spain%20and%20Portugal%20on%2028%20April%202025.pdf';
const TESTER = 'Tester ch. 16 (syllabus guide; not read for this page)';

export default {
  collection: 'energy', chapter: 7,
  items: [
    {
      num: '7.4', kind: 'Model', name: 'Power flow over a line: P = V₁V₂ sin δ / X',
      deps: ['circ-7.10', 'circ-7.4'], see: ['mech-4.15', 'mathbio-1.11', 'circ-9.2'], tags: ['power flow', 'voltage angle', 'synchronism', 'transmission line'],
      refs: [TESTER, 'McCalley, Iowa State University, EE 553 notes, The DC Power Flow Equations, pp. 5–8', 'McCalley, Iowa State University, EE 552 notes, Transmission Lines (2024), pp. 12–23', 'UCTE 2004, Final Report on the 28 September 2003 Blackout in Italy, pp. 27–28', 'St. Clair 1953 and Dunlop, Gutman and Marchenko 1979 (not read; known from McCalley’s notes)'],
      links: { 'DC power flow notes': DCNOTES, 'Transmission line notes': LINES, 'UCTE report 2004': UCTE },
      statement: String.raw`Two buses are held at the voltages $V_1$ and $V_2$ and joined by a line without losses, of series reactance $X$. The state is steady. Let $\delta$ be the angle by which the voltage of bus 1 runs ahead of that of bus 2. Then the real power sent from 1 to 2 is
$$P=\frac{V_1V_2}{X}\sin\delta .$$
Real power flows from the leading bus to the lagging one, even if the leading voltage is the smaller. Bus 1 also supplies the reactive power
$$Q_1=\frac{V_1\,(V_1-V_2\cos\delta)}{X}.$$
The most the line can carry is $V_1V_2/X$, at $\delta=90^\circ$. If a machine is pushed **slowly**, the balance of push and pull is lost there. A sudden push can lose it earlier.
With $V_1,V_2$ measured between lines, $P$ is the total of all three phases.`,
      idea: String.raw`The difference of the two voltages drives the current:
$$I=\frac{V_1e^{i\delta}-V_2}{iX}.$$
Dividing by $i$ turns this arrow by a right angle. So the part of the difference that stands **across** $V_2$, of height $V_1\sin\delta$, makes a current in step with $V_2$: that is real power. The part **along** $V_2$ makes a current a quarter turn off: that is reactive power.
**Why 90° matters.** Let a machine with constant power $p$ push against a stiff grid. Below 90° a larger angle carries more power and pulls the machine back. Above 90° it carries less, and the machine runs further away. Each $p$ below the top has one balance point of each kind; at the top the two merge.
**Why a sudden step is worse.** The machine gains speed until it reaches the balance point and overshoots. Without damping it turns back only if the braking area above the power line can match the area where it sped up. From rest at zero power that holds up to 0.7246 of the top power. This is the pendulum with a constant torque.`,
      caption: String.raw`**The sine law:** drag the tip of $V_1$, or use the slider. The green height and the green curve rise and fall together. The purple length along $V_2$ and the purple curve do the same for the reactive power that arrives; to the left means that bus 2 has to supply it. Make $V_1$ smaller than $V_2$: real power still flows from the leading bus. Go past 90°: nothing breaks when the angle is set by hand; the power just falls again. Then raise $R/X$: the arriving power (red) leaves the sine law and peaks earlier.
**Push slowly or suddenly:** at 0.72 the first swing goes past 90° to 123.5° and comes back. At 0.73 it is lost. Now choose “slowly”: 0.73 is easy, 0.99 still holds, and 1 does not. Add damping of 0.2, choose “in one step” again and set 0.80: it holds. With damping the two areas are no longer equal, so they are not drawn.
**Longer lines:** make the line short, then long. A short line is limited by heating long before the angle matters. For a long one the allowed angle decides, and one lumped $X$ gives too little.`,
      scope: String.raw`**Assumptions.** No resistance, no shunt terms, held voltages. With $V_1=V_2$, $R/X=0.1$ moves the peak of the arriving power to 84.3° and 89.6% of the lossless top; $R/X=0.3$ to 73.3° and 68.3%. So this is a law for high-voltage lines, and a poor one for street cables.
**The angle** $\delta$ is between two voltages. It is not the power-factor angle.
**The swing** uses $\ddot\delta=p-\sin\delta-c\,\dot\delta$, with constant voltage behind the machine and a stiff far end; controls can move the limit. The slow change is spread evenly over 50 small-swing periods.
**Long lines** need $Z_c\sin(\beta\ell)$ in place of $X$. We take 60 Hz, a wave speed of 294,000 km/s and no losses. At 800 km the top power is 1.17 times the surge impedance loading, not 0.97. The chart stops before a quarter wavelength (1,225 km).
**Practical limits** come first. McCalley’s notes describe the St. Clair planning curve: heating for short lines (about 3 times the surge impedance loading), a voltage drop of 5% for medium ones, and for long ones 44° **counted over the line and the systems at both its ends**. Our slider sets the angle along the line alone, and the voltage-drop limit is not drawn.
**A real angle.** On 28 September 2003 a Swiss line could not be closed again: the angle across the open ends was 42°.`,
      viz: lineViz,
    },
    {
      num: '7.5', kind: 'Method', name: 'DC power-flow approximation',
      deps: ['energy-7.4', 'circ-2.8'], see: ['circ-2.7', 'circ-2.11', 'circ-3.1', 'num-2.13'], tags: ['power flow', 'graph laplacian', 'networks', 'linearisation'],
      refs: [TESTER, 'McCalley, Iowa State University, EE 553 notes, The DC Power Flow Equations, pp. 1–10', 'U.S.–Canada Power System Outage Task Force 2004, Final Report, p. 6', 'Hörsch, Ronellenfitsch, Witthaut and Brown, Linear Optimal Power Flow Using Cycle Flows (abstract and introduction)', 'Purchala and others 2005; Stott, Jardim and Alsac 2009 (further reading on accuracy; not read)'],
      links: { 'DC power flow notes': DCNOTES, 'Task force report 2004': TASK, 'PGLib-OPF test grids': 'https://github.com/power-grid-lib/pglib-opf', 'Licence CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/', 'Hörsch and others': 'https://arxiv.org/abs/1704.01881' },
      statement: String.raw`Take the line law of 7.4 for every line of a grid and assume
(a) resistance is much smaller than reactance,
(b) every voltage has size 1 per unit,
(c) angle differences are small, so $\sin\delta\approx\delta$ in radians,
(d) shunt terms can be left out.
Then the flow from bus $i$ to bus $j$ is
$$f_{ij}=\frac{\theta_i-\theta_j}{x_{ij}},$$
and the powers $p$ put in at the buses satisfy
$$p=L\,\theta ,$$
with $L$ the graph Laplacian of weights $1/x_{ij}$ (circ-2.8). A solution exists exactly when the injections add to zero on each connected part. The flows are then unique; the angles are unique up to one constant per part.
The name is an analogy: power, angle and reactance play the roles of current, voltage and resistance. **Nothing here is direct current.**`,
      idea: String.raw`At each bus, what goes in must go out. Around each loop, the angle differences $x f$ must add to zero. Together these fix every flow. So power divides by **reactance**. It follows neither the contract nor the line with the highest rating.
In a triangle of equal lines, a transfer between two corners sends 2/3 over the direct line and 1/3 round the third corner. The task force on the blackout of 2003 describes the same thing: power uses all connected paths, “in inverse proportion to the impedance”.
**Adding a line** sets a new condition for the loops it closes, so flows shift on many old lines. It shifts nothing if its two ends had the same angle: then it carries nothing, like the balanced bridge (circ-2.11). A line whose loss would split the grid **even with the new line in place** keeps its flow too, since the balance on each side fixes it. If the new line closes a loop around it, its flow can change.
**What the approximation buys.** The equations are linear. Effects of several transfers add, and one solution of a linear system replaces the repeated steps of Newton’s method.
**Solving.** $L$ itself has no inverse. Fix the angle of one bus in each part, remove its row and column, and solve what is left.`,
      caption: String.raw`**Change a grid:** line 2–4 is chosen and not yet built. Switch it on: all six old flows change, and 4–5 carries more than before. Then press “give its two ends the same angle”: the new line carries nothing, and the grey and blue bars agree. Tap another line to choose it. Go back to the grid as given and take out lines 1–4, 3–4 and 4–5: bus 4 is cut off with a load to serve, and there is no solution.
**Where 100 MW goes:** the bars show each line’s share. Most lines take part, not only the shortest route (orange). Send power from bus 33 to its neighbour 19: that line carries all of it, because there is no other way.
**Against the full equations:** points on the green line are exact. Raise the resistances and watch points leave it. Set them to 0: the fit is much better, so resistance is the main fault here. Then raise all loads.`,
      scope: String.raw`**What it leaves out:** losses, reactive power and voltages. A loading in MVA cannot be read from it.
**The five-bus grid** starts from open data (6 lines). The generation and the reactance 0.02 of new lines are ours. Bus 4 takes up the difference between generation and load, without a limit.
**How good is it?** Computed here with all generator voltages at 1 per unit, the cheapest dispatch, and one reference bus that covers the losses. We compare lines above a tenth of the largest flow, using the mean of the two ends. Median and worst error are 2.7% and 12.0% for 14 buses, 1.4% and 7.3% for 30, 1.6% and 12.4% for 39. Losses are 7.3%, 6.7% and 0.7% of the load. With resistances times 8, the 39-bus figures are 19% and 138%. These are three test grids, not a general bound. Others judge the accuracy differently; we did not read those papers.
**Small angles alone** cost little: 0.5% at 10°, 4.7% at 30°.
**Transformers.** A tap ratio $t$ is counted by the weight $1/(xt)$. There are no phase shifters.
**When Newton’s method fails** from equal voltages, that does not prove that no solution exists.
**Data.** PGLib-OPF v23.07, CC BY 4.0. Five buses: F. Li and R. Bo 2010, © 2010 IEEE. 14 and 30 buses: © 1999 Richard D. Christie, University of Washington. 39 buses: © 1989 IEEE. Changes: columns selected; positions and dispatch computed here.`,
      viz: gridViz,
    },
    {
      num: '7.6', kind: 'Concept', name: 'Reactive power and voltage control',
      deps: ['circ-7.11', 'energy-7.4'], see: ['mathbio-1.11', 'circ-3.5', 'circ-9.3', 'energy-7.5'], tags: ['reactive power', 'voltage', 'capacitor', 'voltage collapse'],
      refs: [TESTER, 'FERC staff 2005, Principles for Efficient and Reliable Reactive Power Supply and Consumption, pp. 18–20 and 33', 'ENTSO-E Expert Panel 2026, Grid Incident in Spain and Portugal on 28 April 2025, final report, p. 24', 'U.S.–Canada Power System Outage Task Force 2004, Final Report, p. 81', 'Simpson-Porco, Dörfler and Bullo 2016, Voltage collapse in complex power grids, Nature Communications 7, 10790'],
      links: { 'FERC staff 2005': FERC, 'ENTSO-E final report 2026': IBERIA, 'ENTSO-E summary': 'https://www.entsoe.eu/publications/blackout/28-april-2025-iberian-blackout/', 'Task force report 2004': TASK, 'Simpson-Porco and others': 'https://www.control.utoronto.ca/~jwsimpson/papers/2014c.pdf' },
      statement: String.raw`A source feeds a load $P+iQ$ at voltage $V_2$ through a short line $R+iX$. The voltage lost on the line has a part along $V_2$ and a part at right angles to it:
$$\frac{RP+XQ}{V_2}\quad\text{and}\quad\frac{XP-RQ}{V_2}.$$
On high-voltage lines $X\gg R$. For moderate loads the **size** of the voltage then follows mostly the reactive power $Q$, and its **angle** the real power $P$. So voltage is controlled by making or taking reactive power near the load.
- **Heavy lagging load:** the voltage sags. Capacitors or a generator’s excitation supply $Q$.
- **Long line, little load:** the line itself makes reactive power and the voltage **rises**. Reactors take it.
There is an edge. With $R=0$, a source $E$ and a load of fixed power at a lagging angle $\varphi$, no voltage exists beyond
$$P_{\max}=\frac{E^2}{2X}\,\frac{\cos\varphi}{1+\sin\varphi}.$$`,
      idea: String.raw`**Why near the load?** Bringing reactive power over a line needs a difference in voltage and extra current, and the line itself uses $XI^2$. The FERC staff put it as: “reactive power does not travel well”.
**A line gives and takes.** Its capacitance makes reactive power in proportion to $V^2$, its inductance uses it in proportion to $I^2$. With little load the first wins, and an open line ends at $1/\cos(\beta\ell)$ times the voltage at its start. With heavy load the second wins.
**Why there is an edge.** To carry a fixed power at a lower voltage, the current must grow, which lowers the voltage further. For each load below the edge there are two voltages: the upper one is the normal state. At the edge they meet, and beyond it there is none.
**Why capacitors mislead.** A capacitor gives $BV^2$: at 0.8 of the normal voltage only 64%. It moves the edge to a larger load, but also to a higher voltage. With $X=0.25$, power factor 0.95 and $B=1.5$ the edge lies at a voltage of 0.99. The voltmeter reads normal just before the end.`,
      caption: String.raw`**A long line:** the opening load sags. Add capacitors until the end is back in the green band. Then set the load to 0 and keep them: the voltage climbs far too high. Now use a reactor. Choose “automatic” and move the load: the device gives or takes what is needed, up to 0.8. The bars add to zero every time.
**Near the edge:** with no support, raise the load: the gold point slides down to the red one at 1.448, and then no voltage works. Set the capacitor to 1.5 and the load to 2.3: the voltage is about 1.05, yet the edge is less than 1% away. Compare the controlled source. Then let the load keep its impedance and raise it further: past the edge there is still a voltage, only a low one.
**Real or reactive?** Move the load in the map. With small $R/X$ the lines of equal voltage lie nearly flat: $Q$ decides. Raise $R/X$ to 3, as in a cable: now $P$ weighs more.`,
      scope: String.raw`**The model names matter.** The edge belongs to a load of **fixed power**. With a fixed impedance every voltage is a steady state, and there is no collapse. Real loads lie between and change with time.
**The controlled source** holds normal voltage up to a fixed reactive limit; a real one is limited by its current. The automatic device on the long line works the same way, both ways.
**The long line** is lossless, at 50 Hz with a wave speed of 294,000 km/s, and fed at 1 per unit. An open end reaches 1.054 at 300 km and 1.162 at 500 km. The band of ±5% is our choice. The map uses $|Z|=0.1$ per unit.
**Two blackouts, not one story.** The task force on 14 August 2003 (North America) states that voltage collapse was not a cause of the cascade, though reactive reserves were short. On 28 April 2025 in Spain and Portugal the voltage first **rose**. The expert panel names many interacting causes, among them gaps in voltage and reactive power control and generators that switched off on high voltage; frequency and synchronism failed in the last seconds. It states that its list is not a ranking. Neither event is modelled here.
**Whole networks.** Simpson-Porco, Dörfler and Bullo give a test that guarantees a high-voltage solution in a simplified model without the link to real power. It is sufficient, not necessary, and they warn that it becomes too optimistic when much real power flows.`,
      viz: voltViz,
    },
  ],
};
