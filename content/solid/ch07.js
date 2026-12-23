// Solid Mechanics, chapter 7: 7.1–7.4. Views in ch07.viz.js, models in ch07a.model.shared.js.
import { curvatureViz, integrationViz, sumViz, areaViz } from './ch07.viz.js';

const LEVIEN = 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/2008/EECS-2008-103.pdf';
const NAVIER = 'https://archive.org/details/bub_gb_XNxymwWaTDkC';

export default {
  collection: 'solid', chapter: 7,
  title: 'Beam deflection and plates',
  summary: String.raw`A loaded beam bends most sharply where its moment is largest and its stiffness smallest. This one statement, joined to the balance of forces, gives the fourth-order Euler–Bernoulli equation, and the first half of the chapter solves it in several ways: by integration, by adding single loads, by areas of the moment diagram, and with one formula for the whole beam. The supports supply the missing constants, and with more supports than statics needs they supply forces too. The second half changes the model: soil under a rail, shear in short beams, vibration, a crowd on a footbridge, and plates that bend in two directions.`,
  items: [
    {
      num: '7.1', kind: 'Theorem', name: 'Euler–Bernoulli beam equation',
      deps: ['solid-6.2', 'solid-6.4'], see: ['solid-6.3', 'solid-6.12', 'solid-1.4', 'geol-5.4'], tags: ['beam', 'curvature', 'bending stiffness', 'yielding'],
      credit: 'Jacob Bernoulli, 1691–1694; Daniel Bernoulli and Euler, 1742–1744; Navier, 1826',
      refs: ['Gere–Goodno §9.2 (syllabus guide; not read for this page)', 'Levien 2008, The elastica: a mathematical history', 'Navier 1826, Résumé des leçons, §74', 'Galileo 1638, Second Day, Prop. I (transl. Crew & de Salvio, 1914)', 'J. Bernoulli 1694 and Euler 1744 (not read; known from Levien)'],
      links: { history: LEVIEN, navier: NAVIER, galileo: 'https://archive.org/details/dialoguesconcern00galiuoft' },
      statement: String.raw`Let $x$ run to the right and the deflection $v$ upward. Loads $q$ count positive downward, and a moment $M$ that makes the beam sag is positive. A slender beam that stays linear elastic, with plane sections and bending about a principal axis, without axial force, bends at each place with the curvature
$$\kappa=\frac{M}{EI}.$$
$E$ is Young’s modulus and $I$ the second moment of area of the section; $EI$ is the **bending stiffness**. Where the slope is small, $|v'|\ll1$, the curvature is nearly $v''$. With the balance of forces from 6.2 this gives
$$\begin{aligned}EI\,v''&=M,\\ (EI\,v'')''&=-q.\end{aligned}$$
Many books let $v$ point downward and write $EI\,v''=-M$. The beam is the same.`,
      idea: String.raw`Bend a short piece into an arc of radius $1/\kappa$. A fibre at height $y$ above the neutral axis changes its length by the fraction $-\kappa y$ (6.3). Hooke’s law turns this into the stress $-E\kappa y$. Add up its turning effect over the section:
$$M=\int E\kappa y^2\,dA=EI\,\kappa.$$
Two uses of the balance of forces, $M'=V$ and $V'=-q$, remove $M$.
The exact curvature of a line is $v''/(1+v'^2)^{3/2}$. At a slope of 5% the bracket changes it by less than 0.4%, so for such slopes $v''$ will do.
Because $y$ is squared, fibres far from the axis count most. For a rectangle of width $b$ and height $h$, $I=bh^3/12$: twice the width gives twice the stiffness, twice the height gives eight times.`,
      caption: String.raw`**Read the curvature:** drag the two loads and the gold gauge, or use the sliders. The gauge has three feet; how far the middle one lies below the outer two tells how sharply the line bends. Compare its dots with $M/EI$. Bring a load between the feet: the dots cut the corner. Then bring the feet closer together. Make both loads point down: the bend keeps one sign.
**What makes it stiff:** change the material, then the height, then turn the bar on its side. The loads and their moment never change here, only the answer to it. Strips far from the axis are drawn in stronger colour, because they count more.
**Where the law stops:** raise the load past 100%. The outer fibres yield, and the middle of the bar bends more than $M/EI$ allows. At 150% this model has no answer left.`,
      scope: String.raw`**How the pictures are made.** The line is solved from the fourth-order equation, piece by piece between the loads; $M$ in $M/EI$ comes separately, from the balance of forces. The gauge uses only the line. It assumes small slopes, and it reads an average over its own width. The bar of the first picture is steel, 60 mm wide and 100 mm high, $E$ = 210 GPa, so $EI$ = 1050 kN m². Its own weight is left out. The second picture shows only the bending added by two loads of 50 N: the weight of those bars, often larger than the loads, is left out there and in the third picture too.
**Drawn too large.** At true scale the deflections could hardly be seen. In this chapter’s first four lessons the title of each such picture says how many times they are enlarged. The factor depends on the width of the screen and in some pictures on the loads; the axes give the true values.
**Assumed values.** $E$ = 210, 68.9 and 11 GPa for steel, aluminium alloy 6061-T6 and timber of class C24 along the grain are the table values of chapter 1, not measurements made here.
**Past first yield** the third picture uses an ideal material: elastic up to an assumed 250 MPa, then flowing at constant stress. For a rectangle this gives $\kappa/\kappa_y=1/\sqrt{3-2M/M_y}$, where $y$ marks first yield, without limit as $M\to1.5\,M_y$ (see 6.12). Real steel hardens and does better.
**Other limits.** Short, deep beams also shear (7.8). Large slopes need the exact curvature (7.2). Strongly curved bars, sections turned away from their principal axes (6.11) and beams with a large axial force need other equations.
**History.** Galileo let a beam turn about its lower edge; the translators of 1914 call this the one fundamental error of the proof. According to Levien, Jacob Bernoulli posed the problem of the bent strip in 1691 and published a solution in 1694, with the neutral line in the wrong place. This does not spoil the shape of a thin strip, only the constant in front. Euler classified all the shapes in 1744, after Daniel Bernoulli had suggested an energy principle in a letter of 1742. Navier put the neutral line at half height for a rectangle under very small strains in 1826.`,
      viz: curvatureViz,
    },
    {
      num: '7.2', kind: 'Method', name: 'Deflection by integration',
      deps: ['solid-7.1'], see: ['solid-6.2', 'solid-6.1'], tags: ['integration', 'boundary conditions', 'large deflection', 'elastica'],
      refs: ['Gere–Goodno §9.3 (syllabus guide; not read for this page)', 'Gere–Goodno §9.4 (syllabus guide; not read for this page)', 'Levien 2008, The elastica: a mathematical history', 'Gao, Liu & Liao 2020, arXiv 2010.16185, §3', 'US National Bureau of Standards 1975, NBSIR 75-906'],
      links: { elastica: LEVIEN, experiment: 'https://arxiv.org/pdf/2010.16185', 'deflection limits': 'https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nbsir75-906.pdf' },
      statement: String.raw`For a beam that obeys 7.1, each quantity is the integral of the one before. With $x$ measured from the left end,
$$\begin{aligned}V(x)&=V_0-\int_0^x q\,ds,\\ M(x)&=M_0+\int_0^x V\,ds,\\ v'(x)&=\theta_0+\int_0^x\frac{M}{EI}\,ds,\\ v(x)&=v_0+\int_0^x v'\,ds.\end{aligned}$$
A point load $P$ makes $V$ jump down by $P$. Each step brings one constant, and the **supports** fix them: $v=0$ and $M=0$ at a simple support at an end, $v=0$ and $v'=0$ at a clamp, $M=0$ and $V=0$ at a free end. (If a load stands right on the free end, $V$ is as large as that load there.) A beam held just enough has four such conditions. Forces and moments alone give $V_0$ and $M_0$, and then $\theta_0$ and $v_0$ follow. Constant $EI$ and one load give, for the largest deflection,
$$\frac{PL^3}{3EI}\quad\text{and}\quad\frac{PL^3}{48EI},$$
the first for a clamped beam with the load at its tip, the second for two supports with the load in the middle.`,
      idea: String.raw`$M/EI$ tells only how the beam **bends**. Two beams bent alike may still be shifted or tilted against each other: adding $c+\theta x$ to $v$ changes no curvature. That is all that is unknown after two integrations, and so two conditions on $v$ settle it. On the plane of all pairs $(\theta_0,v_0)$ each condition is a straight line, and the beam is where they cross.
With two simple supports $\theta_0$ is not known at the left end alone. It depends on the condition at the far end, so the last constant is found only after the integration has run through the whole beam.
The deepest point is where $v'=0$, not where the load stands. For a load off the middle the two differ.
The equation $EI\,v''=M$ also replaces the true curvature by $v''$. For a long, soft strip the true shape follows from $EI\,d\varphi/ds=M$, where $\varphi$ is the angle and $s$ the length **along** the strip.`,
      caption: String.raw`**From load to deflection:** choose a step and drag the gold line. The two curves of the step are drawn tall. The gold area in the upper one gives the gold arrow in the lower one: divided by $EI$ in the step from moment to slope, and with a minus sign in the step from load to shear, where $P$ counts as well once $x$ has passed it. Change the beam and see which ends carry the green dots. In the last step, compare the deepest point with the place of $P$.
**Find the constants:** the bending is already right; move the gold point until the red misses are gone. A miss below 1 mm, or 0.3 thousandths of slope, counts as met, since a hand cannot do better. Each support condition is a line in the right picture. Then press “meet the supports” for the exact pair.
**A very flexible beam:** raise the load. The dashed line stretches the beam, the true one keeps its length and draws its tip back. At $PL^2/EI$ = 1 the tip has sunk by 0.30 of the length and the simple equation is already 10.5% too high.`,
      scope: String.raw`**The numbers.** The first two pictures use a steel bar of 3 m with $EI$ = 1050 kN m². The area is added up numerically, and the values “at $x$” come from a separate solution of the whole beam.
**When is a slope small?** What counts is the slope, not the millimetres. For the clamped strip with a load at the tip the simple drop is 1% too large at $PL^2/EI$ = 0.30, where the tip has sunk by 0.098 of the length, 5% at 0.68 and 10% at 0.98. Above 3 it says that the tip sinks by more than the whole length of the beam. These figures are computed here for a thin strip that does not stretch, without weight, under a load that **stays vertical**. A load that turns with the tip gives others.
**Measured?** Gao, Liu and Liao loaded a flexible cantilever with 1.1 to 13.8 N in several directions and report that the large-deflection calculation and the measured tip differ by at most 3.97%; we read this as a share of the length. Their points are printed only as a figure, so none are plotted.
**More supports than needed.** Then statics no longer gives $V_0$ and $M_0$. All four constants come from the supports together (7.5).
**Limits in building codes,** such as 1/360 of the span, are conventions. A report of the US National Bureau of Standards traces them, at second hand, to Thomas Tredgold’s 1/480, meant to keep plastered ceilings from cracking, and to F. E. Kidder’s 1/360 for floor joists, which the 1931 edition of the handbook gives for beams under plastered ceilings. They do not mark the point where a beam fails.`,
      viz: integrationViz,
    },
    {
      num: '7.3', kind: 'Method', name: 'Superposition of deflections',
      deps: ['solid-7.1'], see: ['sig-2.2', 'circ-3.1', 'circ-3.7', 'em-1.4'], tags: ['superposition', 'linearity', 'reciprocity', 'contact'],
      credit: 'Reciprocity: Maxwell, 1864 (frames); Betti, 1872; Rayleigh, 1873',
      refs: ['Gere–Goodno §9.5 (syllabus guide; not read for this page)', 'Maxwell 1864, Phil. Mag. 27, 294–299', 'Charlton 1960, Nature 187, 231 (opening paragraph only)', 'Betti 1872 and Rayleigh 1873 (not read; known from Charlton)'],
      links: { maxwell: 'https://archive.org/details/londonedinburg4271864lond', credit: 'https://www.nature.com/articles/187231a0.pdf' },
      statement: String.raw`Let a beam obey $(EI\,v'')''=-q$, with supports that stay the **same for every load** and ask only that $v$ or $v'$ be zero, or that a moment or force be zero. If the loads $q_1$ and $q_2$ alone give the deflections $v_1$ and $v_2$, then
$$c_1q_1+c_2q_2\quad\text{gives}\quad c_1v_1+c_2v_2$$
for all numbers $c_1,c_2$. So a hard case can be put together from a table of simple ones. For two supports and a load $P$ at $a$, with $b=L-a$,
$$v(x)=-\frac{Pbx\,(L^2-b^2-x^2)}{6EIL}$$
for $x\le a$; the other side is its mirror image.
A preview of 8.6: a force at $A$ moves $B$ exactly as far as the same force at $B$ moves $A$. Deflections add; stored **energies in general do not**.`,
      idea: String.raw`Differentiating is linear: the fourth derivative of a sum is the sum of the fourth derivatives. The support conditions are linear as well, since zero plus zero is zero. So $c_1v_1+c_2v_2$ solves the equation for the combined load and meets the supports. The beam has only one such solution, so this is it.
Every word counts. If the law of the material bends over, if slopes are large, or if a support works only for some loads, one of the two steps breaks. A stop under the beam is such a support: it can push but not pull, and it pushes only after the gap has closed. Which conditions hold then depends on the load itself. Even a support that always works breaks the simple sum if it holds the beam at a level other than zero: $-g$ plus $-g$ is not $-g$.
Energy is force times deflection, halved. Both grow with the load, so doubling the load gives four times the energy. When two loads act together, each also does work on the deflection made by the other, and this mixed part belongs to neither.`,
      caption: String.raw`**One load at a time:** set “loads put on so far” to 0 and add the loads one by one. Each adds a coloured layer. The blue dashes are the beam solved with all of them at once. Turn a load upward: its layer takes something away. Watch the energies.
**Swap load and gauge:** move the gold point on the map, or the two sliders. The map is its own mirror image, so the two readings agree, although the two curves do not. Change to a clamp on the left: the mirror stays.
**A stop below the beam:** with a gap of 7 mm and $P_1$ = 5 and $P_2$ = 4 kN, each load alone leaves the stop untouched, and both together reach it. Now the sum is wrong. (Beyond 139% of the loads $P_1$ alone reaches it too, so the dashed line bends.) Set the gap to 15 mm, then to 0: the sum is right again. Then turn one load upward. At a gap of 1 mm the stop presses in all three tests, and still the sum is wrong, because the stop holds the beam at −1 mm and not at 0.`,
      scope: String.raw`**The test.** Single curves come from the textbook formulas; the combined curve is one solution of the whole beam with all loads. The beam is the steel bar of 7.1, 4 m long, with $EI$ = 1050 kN m² and no weight.
**Where it fails.** Contacts that open or close, as here; yielding (7.1); large deflections (7.2); and a beam with a changing axial force, because force times deflection is then a product of two answers. With an axial force that stays **fixed**, sideways loads may still be added.
**The stop** is stiff, has no friction and stands at mid-span. When it presses, its push is found from the condition that the beam stays exactly on it. With a gap of 0 it behaves like an ordinary support as long as every load presses on it.
**Reciprocity** pairs a force with the deflection along its own line, and a couple with a rotation. It needs a linear elastic body and supports that do no work. It says nothing about the rest of the two curves. The proof belongs to 8.6.
**Credit is disputed.** Maxwell stated the rule in 1864 for frames with pinned joints, from the conservation of energy, about the stretching between two pairs of joints and not about beams. Charlton pointed out in 1960 that neither Love nor Rayleigh connected it with Maxwell. Love gave it to Betti (1872) and called it a special case of a more general theorem of Rayleigh (1873).`,
      viz: sumViz,
    },
    {
      num: '7.4', kind: 'Method', name: 'Moment-area theorems',
      deps: ['solid-7.1'], see: ['solid-7.2', 'solid-6.5'], tags: ['moment diagram', 'area', 'tangent', 'hinge'],
      credit: 'C. E. Greene, 1874–75; O. Mohr, 1868, for the likeness to a hanging string',
      refs: ['Gere–Goodno §9.6 (syllabus guide; not read for this page)', 'Greene 1875, Graphical Method for the Analysis of Bridge Trusses, §§23–25', 'Dictionary of Scientific Biography, “Mohr, Christian Otto”', 'Mohr 1868 (not read; known from the biography)'],
      links: { greene: 'https://archive.org/details/graphicalmethod00greegoog', mohr: 'https://www.encyclopedia.com/science/dictionaries-thesauruses-pictures-and-press-releases/mohr-christian-otto' },
      statement: String.raw`Take two points $A$ and $B$ of a beam with small slopes, and let $M/EI$ be integrable between them, with **no hinge** in between.
**1. Area gives the turn.** For $A$ to the left of $B$,
$$v'(B)-v'(A)=\int_A^B\frac{M}{EI}\,dx.$$
**2. The moment of the area gives the gap.** Draw the tangent at $A$ and carry it on to $B$. The beam at $B$ lies above it by
$$t_{B/A}=\int_A^B\frac{M}{EI}\,(x_B-x)\,dx,$$
which is the area times the distance from its centre to $B$. A negative value means below.
$t_{B/A}$ is **not** the deflection of $B$. The two are equal when the tangent at $A$ lies along the unloaded beam, as at a clamp.`,
      idea: String.raw`The first rule is $v''=M/EI$ added up from $A$ to $B$. For the second, look at one short piece $dx$ at $x$. It turns everything to its right by the small angle $(M/EI)\,dx$. Seen from $B$, at the distance $x_B-x$, this lifts the beam by that angle times that distance. The pieces add up to the integral. (Or integrate $v''(x)\,(x_B-x)$ by parts.)
The use is that the area is often a triangle, whose size and centre are known without any integral. For the clamped beam with the load $P$ at its tip the area is $-\tfrac12L\cdot PL/EI$, its centre lies $\tfrac23L$ from the tip, and their product is $-PL^3/3EI$.
With two supports no tangent is level at the start. So first find how far the right support lies above the left tangent, $t_L$. This gives the slope at the left, $-t_L/L$. Then a second area gives the deflection of any point.`,
      caption: String.raw`**Area = turn:** drag A and B along the beam. The gold area equals the angle between the two tangents. Beside the beam both tangents start from one point; the gold arrow there is as long as the area, and it should reach from one tangent to the other. Turn the load upward, or make the right half stiffer: the diagram drops there by a step, and the rule still holds.
**Moment of the area = gap:** the area is cut into strips. Each strip bends the beam a little and so opens one gold wedge between two tangents; at B the wedges stack up to the purple gap. The red dot marks the centre of the whole area: its distance to B times the area is the same gap. Exchange A and B: another tangent, another gap.
**Find a deflection:** follow the two steps for the beam on two supports, then take the clamped beam, where one step is enough.
In the first two modes choose the beam with a **hinge** and put A and B on both sides of it: its free turn, drawn pink, is missing from the area. In the third mode move B past the hinge.`,
      scope: String.raw`**The test.** The areas are added up from the moments, which come from the balance of forces. The beam with its tangents is a separate solution of 7.1. It is 3 m long, with $EI$ = 1050 kN m² in the left half. In thousandths of a radian the angle equals the slope difference, because slopes are small.
**What is needed.** A step in the stiffness does no harm, since the integral does not mind a jump; that is why $M/EI$ is used and not $M$. A hinge does harm. It carries no moment, so it adds nothing to the area, but it lets the slope jump freely. On either side of it the rules hold separately. Large slopes and yielded parts need other equations.
If the diagram has parts of both signs, its “centre” may lie outside the stretch, or nowhere when the parts cancel. The integral is right all the same, and the page then prints no centre.
**Who and when.** Greene’s book, with a copyright of 1874 and 1875 on its title page, states both rules for uniform stiffness: the change of inclination is proportional to the area under the moment curve, and the deviation from a tangent to that area times the distance of its centre. Greene’s method is often dated 1873; we found no text of that year. Of Otto Mohr we read only a biography. It says that in 1868 Mohr saw that the equation of the bent beam has the same form as that of a hanging string, and developed the method of influence lines from it, which, it says, gives the deflections of a loaded beam, even one of varying section, without integrating the equation. It does not mention the area rules, so we do not claim them for that paper.`,
      viz: areaViz,
    },
  ],
};
