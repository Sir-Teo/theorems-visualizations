import { hallViz, forceViz, wireViz, fieldsViz } from './ch07b.viz.js';

const HALL = 'https://archive.org/download/jstor-2369245/2369245.pdf';
const ICT = 'https://archive.org/download/internationalcri0006nati_m5p7/page/leaf432_w1500.jpg';
const ASSIS = 'https://www.ifi.unicamp.br/~assis/Amperes-Electrodynamics.pdf';
const HNIZDO = 'https://arxiv.org/pdf/physics/0303103';
const KITANO = 'https://arxiv.org/pdf/2311.15877';
const NASA = 'https://ntrs.nasa.gov/api/citations/20010038494/downloads/20010038494.pdf';
const NIST = 'https://physics.nist.gov/PhysRefData/XrayMassCoef/tab1.html';
const CODATA = 'https://physics.nist.gov/cuu/Constants/Table/allascii.txt';

export default {
  collection: 'em', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Phenomenon', name: 'Hall effect',
      deps: ['em-7.4', 'em-6.4'], see: ['cm-2.5', 'cm-2.4', 'cm-2.13'], tags: ['Hall effect', 'charge carriers', 'gold leaf', 'Hall coefficient'], credit: 'E. H. Hall, 1879, working with H. A. Rowland',
      refs: ['Purcell ch. 6 (syllabus guide; not read for this page)', 'Hall 1879, Amer. J. Math. 2, 287–292', 'Smith & Campbell 1929, International Critical Tables VI, 416', 'Uhryn et al. 2017, Condens. Matter Phys. 20, 43702', 'Ioffe Institute, NSM Archive: germanium', 'NIST, X-Ray Mass Attenuation Coefficients, Table 1: densities'],
      links: { hall: HALL, table: ICT, aluminium: 'https://icmp.lviv.ua/journal/zbirnyk.92/43702/art43702.pdf', germanium: 'https://www.ioffe.ru/SVA/NSM/Semicond/Ge/electric.html', densities: NIST, constants: CODATA },
      statement: String.raw`A current $I$ runs along a long strip of thickness $t$. A field $B$ passes through the strip at right angles. The carriers have charge $q$ and number density $n$. Charge gathers on the edges until its electric push cancels the magnetic one. Then a steady voltage stands **across** the strip:
$$V_H=\frac{IB}{nqt}.$$
The **Hall coefficient** compares the sideways field with the current density:
$$R_H=\frac{E_y}{J_xB_z}=\frac1{nq}.$$
Its sign is the sign of the carriers. This assumes one kind of carrier, a scattering time that does not depend on energy, a steady state and no current drawn at the edges. With two kinds of carrier, or with the complicated electron motion in many metals, neither the sign nor the size of $1/R_H$ is a count.`,
      idea: String.raw`Reverse the sign of the carriers and keep the current. They now drift the other way. The force $q\,\mathbf v\times\mathbf B$ contains the sign twice, in $q$ and in $\mathbf v$, so it does **not** change: both kinds are pushed to the **same** edge. Only the charge they bring differs, and so the voltage turns round. No measurement of the current alone can do this.
In the end no carrier moves sideways: $qE_y=qv_xB_z$. The speed follows from the current, $v_x=J_x/(nq)$, and $V_H=E_y\times$ width; the width then drops out. A thin strip gives a large voltage, because the same current must run faster through it. That is why Hall’s gold leaf worked where a copper strip ¼ mm thick showed nothing.
With holes and electrons together only the total sideways current must vanish. Mobility then counts twice: with $p$ holes and $n$ electrons per volume, in a weak field, $R_H=\dfrac{p\mu_h^2-n\mu_e^2}{e(p\mu_h+n\mu_e)^2}$.`,
      caption: String.raw`**Inside the strip:** press “switch the field on”, or move the time. Charge gathers, and the orange push grows until it balances the purple one. Then change the carriers from negative to positive: the purple arrow stays, the edge charges and the voltage change sign. Choose **both kinds** with 70% holes: the coefficient still says “electrons”. Now raise the field to 5 T.
**Gold leaf, 1879:** test Hall’s galvanometer current against the product C × M, then against either factor alone. Let another run fix the line.
**Table of 1929:** pick an element with the slider, or tap its row. Each dot is one published value. Compare silver, zinc and aluminium with free electrons.`,
      scope: String.raw`**The model.** The strip is 2 mm wide, carries 1 mA and has the mobilities listed for pure germanium at 300 K (upper limits of 0.39 m²/(V s) for electrons and 0.19 for holes, Ioffe Institute). The sideways drift is drawn in its true angle, but the time during which it lasts is stretched enormously. A “charging time” is $\varepsilon/\sigma$ for a wide slab, with the inertia of the carriers left out; in a thin strip in air the time is different, the end state is not.
**What Hall’s table shows.** The galvanometer current is proportional to current times field, within 8%. It gives **no** Hall coefficient of gold: the galvanometer’s resistance and the thickness of the leaf are not stated, nor are the units of the two currents. Hall called the runs “hastily and roughly made”. Hall also put the ratio of the electric field along the leaf to that across it at about 3000 to 6500. The fields used differ by a factor of 2.0 and those ratios by 2.2, as one expects if the ratio falls as the field rises. From the direction of the effect Hall noted that currents seen as a stream from plus to minus would seem to repel each other, and seen the other way to attract; Hall found it “too early to decide” what that meant. We now read it as negative carriers in gold.
**The table of 1929** lists results of many observers; the spread (zinc from +3.3 to +10.4) is part of the evidence. A bar is the range of fields used. Iron, cobalt and nickel are magnetic, and their own magnetisation adds to the effect. The numbers were retyped from the printed page of 1929, which we take to be in the public domain in the United States by its date; the archive states no licence. The free-electron values use densities and atomic masses from a table of NIST, which calls some of its densities nominal. The number of free electrons is our choice: one electron per atom for Li, Na, Cu, Ag, Au, two for Mg, Zn, Cd, three for Al.
**Positive** does not mean that positive charges travel through zinc: it takes band theory (see cm-2.5). The sign can also change with field: aluminium, negative here in weak fields, is positive in strong ones at very low temperature (Uhryn et al. 2017). That paper, citing an earlier source, names beryllium, magnesium, indium and lead too. In the table of 1929 lead is positive in all its entries, at 1.1 to 1.6 T, so a negative sign in weak fields cannot be seen here, and beryllium is not listed.`,
      viz: hallViz,
    },
    {
      num: '7.6', kind: 'Law', name: 'Force on a current-carrying wire',
      deps: ['em-7.1', 'em-6.1'], see: ['ctrl-2.4', 'vcalc-5.2'], tags: ['magnetic force', 'wire', 'closed loop', 'torque'], credit: 'Ampère, 1820–1826, for forces between circuits; Faraday, 1821, for continuous rotation',
      refs: ['Griffiths §5.1 (syllabus guide; not read for this page)', 'MIT 8.07 (2012), Lecture Notes 11', 'Assis & Chaib 2015, §7.1'],
      links: { lecture: 'https://ocw.mit.edu/courses/8-07-electromagnetism-ii-fall-2012/4c8c6cd312d191f598cde03893a5f614_MIT8_07F12_ln11.pdf', history: ASSIS },
      statement: String.raw`A thin wire carries a steady current $I$, the same everywhere along it. An external field $\mathbf B$ pushes on it with
$$\mathbf F=I\int d\boldsymbol\ell\times\mathbf B,$$
where $d\boldsymbol\ell$ points along the current. If $\mathbf B$ is **uniform** over the wire, only the two ends count:
$$\mathbf F=I\,\mathbf L\times\mathbf B,$$
with $\mathbf L$ the straight arrow from the first end to the last. So a **closed loop in a uniform field feels no net force**. It can still feel a **torque**: a flat loop of area $A$ whose axis makes the angle $\theta$ with $\mathbf B$ feels $\tau=IAB\sin\theta$. In a field that is not uniform the first formula stays true and the other two statements fail.`,
      idea: String.raw`A piece $d\boldsymbol\ell$ holds moving charge $dq$ with $dq\,\mathbf v=I\,d\boldsymbol\ell$, and each charge feels $q\,\mathbf v\times\mathbf B$ (7.1). The carriers pass the push on to the metal, partly through the Hall field (7.5).
When $\mathbf B$ is the same everywhere it can be taken out of the sum: $\int d\boldsymbol\ell\times\mathbf B=\left(\int d\boldsymbol\ell\right)\times\mathbf B$. What is left, $\int d\boldsymbol\ell$, is the walk along the wire, and the sum of all steps of a walk is the arrow from start to finish. For a flat wire with $\mathbf B$ straight through the page, the picture says it at once: each force is its piece of wire **turned by a quarter turn** and scaled, so the forces placed head to tail draw the wire again. A closed wire gives a closed chain.
For the flat loop, a field out of the page that grows to the right by $dB/dx$ leaves the net force $IA\,dB/dx$ to the right. Here $A$ counts as positive when the current runs anticlockwise. So a loop whose axis points along the field is pulled toward stronger field; one whose axis points against it is pushed toward weaker field.`,
      caption: String.raw`**A bent wire:** drag the points, or choose one and use the arrow buttons. The red forces placed head to tail give the blue total. In a uniform field it equals the green arrow of the straight wire; the two are then drawn side by side. Let B change to the right: they part.
**A closed loop:** set the change of B to 0 and bend the loop as you like: the chain closes. Change B again: a force is left over, and it equals the green arrow. Reverse B: the loop is now pushed toward the weaker field.
**What turns it:** tilt the field. The forces still cancel, but one side goes up and the other down. The angle in the formula is counted from the axis, which the right-hand rule fixes: it turns over when you bend the loop until its current runs clockwise. Try the figure of eight, whose two halves work against each other.`,
      scope: String.raw`$\mathbf B$ is the field of everything **except** this wire. A thin wire is assumed. The pictures use a flat wire and, for the changing field, a $B$ through the page that grows evenly to the right; on the page such a field is allowed by Maxwell’s equations if it also has a part along the page above and below it. The endpoint rule itself holds for wires of any shape in space.
An open wire is part of a circuit: its current must come and go through leads, and the leads feel forces too.
The curved wire is drawn as 64 (open) or 96 (closed) short straight pieces, and the sums are exact for these pieces, so the zero of the closed loop is not an accident of the drawing.
Forces of this kind can move the wire. Where the energy comes from is the subject of 7.3.
History: in September 1821 Faraday made the end of a wire turn round a fixed magnet without stopping. Assis and Chaib note that many authors call this the first electric motor. We read Faraday and Ampère only as these two authors quote them.`,
      viz: forceViz,
    },
    {
      num: '7.7', kind: 'Law', name: 'Biot–Savart law',
      deps: ['em-6.1', 'em-6.2'], see: ['fluid-3.5'], tags: ['Biot–Savart law', 'steady current', 'current element', 'Ampère'], credit: 'Biot & Savart, 1820; the step to an element: Laplace, unpublished; bent wire corrected after Savary, 1823',
      refs: ['Griffiths §5.2 and Feynman II ch. 14 (syllabus guides; not read for this page)', 'Assis & Chaib 2015, chs. 2, 6, 9, 10, 17', 'Hnizdo 2003', 'Kitano 2023 (abstract and parts)', 'Biot 1821 and 1824, Savary 1823, Ampère 1826 (read only as quoted by Assis & Chaib)'],
      links: { history: ASSIS, comment: HNIZDO, displacement: KITANO, constants: CODATA },
      statement: String.raw`A **steady** current $I$ in a thin closed wire makes at the point $\mathbf r$ the field
$$\mathbf B(\mathbf r)=\frac{\mu_0I}{4\pi}\oint\frac{d\boldsymbol\ell\times\mathbf R}{R^3}.$$
Here $\mathbf R$ runs from the piece $d\boldsymbol\ell$ of the wire to $\mathbf r$, and $\mu_0=1.25663706127(20)\times10^{-6}$ N/A², a measured constant. For current spread through a volume, $I\,d\boldsymbol\ell$ becomes $\mathbf J\,d^3r'$.
Steady means $\nabla\cdot\mathbf J=0$: the current closes on itself, or comes from and goes to infinity. The integral as a whole is the law. One piece $d\boldsymbol\ell$ is a **term of a sum**: a steady current cannot start and stop, so a piece alone is not a steady current, and its share is not the field of any circuit made of that piece only. (It would be the field if the current returned evenly through a conducting medium all round.)`,
      idea: String.raw`Each piece adds a small arrow at right angles both to itself and to the line toward the point. Its size falls as $1/R^2$ and is largest when the piece is seen from the side. Then the arrows are added head to tail.
Measurements fix only the total, so another rule for the pieces may do as well. **Ampère’s** force between two elements, $d\mathbf s$ and $d\mathbf s'$, points along the line that joins them:
$$\begin{aligned}d^2\mathbf F=&-\frac{\mu_0II'}{4\pi}\frac{\hat{\mathbf r}}{r^2}\big[2\,d\mathbf s\cdot d\mathbf s'\\&-3(\hat{\mathbf r}\cdot d\mathbf s)(\hat{\mathbf r}\cdot d\mathbf s')\big].\end{aligned}$$
Biot–Savart with $I\,d\mathbf s\times\mathbf B$ gives another force for each pair, often not along that line. The two differ by something that sums to zero round a closed circuit, and so no experiment with closed circuits can choose between them.
For a wire bent at a point at distance $c$, with both arms folded away from the needle at the angle $i$, the sum gives $\tan(i/2)$ times the action of a straight wire.`,
      caption: String.raw`**Draw a wire:** drag on the page, or use the draw buttons. With a finger, press “start a new wire” first; until then a finger scrolls the page. Move the purple point and lift it above the page. Follow one gold piece: which pieces add most? Then switch off “close the circuit”: the sum is now the share of one part, and this wire alone cannot carry a steady current.
**Two laws for one element:** the orange and the purple chain take different ways and end at the same green dot. Open the circuit and they part, sometimes more in direction than in size. Turn the test element.
**The bent wire, 1820:** compare the two rules at 90°, 60°, 30°. How small must your timing error be to tell them apart?`,
      scope: String.raw`**The numbers of Biot and Savart.** On 30 October 1820 they reported, from the swings of a magnetic needle, that a long straight wire acts as 1/distance. On 18 December they reported on the bent wire, and Biot wrote in 1821 that its action is in proportion to the angle $i$. Savary’s calculation, read in 1823, gave $\tan(i/2)$; Biot repeated the test and changed the statement in the edition of 1824. In units of the straight wire the first rule is too large by at most 0.09. Biot remarked that the two differ only in hundredths. We found no table of their timings in what we read, so none is plotted; the curve is a sum over elements and the timing error is yours. The test assumes that the action is proportional to 1/(period)² and that no other magnetic force turns the needle. The ratio comes from one timing at the bent wire and one at the straight wire, each with your error and independent of each other; it then has $2\sqrt2$ times your error.
**Credit.** The step from the long wire to an element falling as $1/r^2$ was Laplace’s; to the knowledge of Assis and Chaib it was never published. They also stress that it does not follow from the long wire alone, since other element laws give the same total, and that Biot and Savart never wrote of the magnetic field of an element.
**Limits.** The wire here has no thickness, so points nearer than 3 mm are refused; where a drawn wire crosses itself, it passes without contact. For currents that change in time the exact form (Jefimenko’s) adds delay and a term in the rate of change; Hnizdo shows that the plain law stays right if the current is constant or changes evenly in time. A claim in print that the plain law is general was corrected by Hnizdo, and its authors agreed. A lone finite wire with a constant current charges its ends. The law then still gives the right field, but that situation is not steady; Kitano argues that the effect of the changing electric field is already contained in the integral.`,
      viz: wireViz,
    },
    {
      num: '7.8', kind: 'Model', name: 'Fields of a straight wire and a circular loop',
      deps: ['em-7.7'], see: ['fluid-3.8'], tags: ['straight wire', 'current loop', 'elliptic integrals', 'numerical integration'], credit: 'Biot & Savart, 1820, for the long wire',
      refs: ['Griffiths §5.2 (syllabus guide; not read for this page)', 'Simpson, Lane, Immer & Youngquist 2001, NASA', 'Hnizdo 2003', 'Assis & Chaib 2015, §6.1'],
      links: { loop: NASA, wire: HNIZDO, history: ASSIS, constants: CODATA },
      statement: String.raw`**Straight wire.** At the distance $s$ from the middle of a straight side of length $L$, that side adds
$$B_L=\frac{\mu_0I}{2\pi s}\;\frac{L/2}{\sqrt{s^2+L^2/4}}$$
to the field of its circuit. When $L\gg s$ and the rest of the circuit is also far away, the whole field tends to $\mu_0I/(2\pi s)$, in circles round the wire.
**Circular loop** of radius $R$, on its axis at height $z$:
$$B=\frac{\mu_0IR^2}{2(R^2+z^2)^{3/2}}.$$
Off the axis the field of a thin loop is exact in terms of the complete elliptic integrals $K$ and $E$. Inside the loop, in its plane, it is **smallest at the centre** and grows toward the wire: at $R/2$ it is 1.246 times the value at the centre.`,
      idea: String.raw`For the straight side every piece pushes the field the same way, so sizes simply add; seen from the point, the side fills an angle, and the sum is set by the sines of the angles to its two ends. Ten times longer than $s$ is already 98% of an infinite wire. But a side is not a circuit. At a point outside the rectangle, level with the middle of the side, both the two ends and the return wire push the field the other way, so the whole circuit always gives less than the straight side alone.
On the axis of a loop the sideways parts cancel in pairs and the parts along the axis are all equal, which gives the simple formula. Off the axis the distances differ from piece to piece. With $\rho$ the distance from the axis and
$$k^2=\frac{4R\rho}{(R+\rho)^2+z^2}$$
the sum becomes $K$ and $E$. Near the wire the field looks like that of a straight wire, so it must grow there without limit as the wire gets thinner.`,
      caption: String.raw`**Straight wire:** lengthen the straight side. Its own share climbs to 1, but the whole circuit stays below until D is large too. Try L = D = 1000 cm.
**Circular loop:** drag the gold point, or use the sliders, from the centre toward the wire. The teal curve bends up, not down. Switch the plot to “parallel to the axis” and compare with the axis formula.
**Test the loop formula:** a closed polygon needs no elliptic integrals, only straight wires. Raise the number of pieces and watch the difference fall. Then make the common mistake: programs differ in whether they ask for $k$ or $k^2$. At distance 0 it does not show; at 2 radii, height 0, with 100 pieces or more, over half of the field is missing.`,
      scope: String.raw`Steady current, thin wire, vacuum. The circuit of the first picture is a flat rectangle with 10 A; the point lies outside it, level with the middle of the straight side. All fields there are sums of four exact terms of the kind above. The picture shows at most about 12 times the distance $s$ around the point, so distant sides are off the page.
The map of the loop is a cut through the axis. Its lines enclose equal steps of flux, and the innermost regions are left without lines, so the crowding of lines gives only a rough idea of strength; colour gives it exactly. Colour stops at ten times the centre field. Points within 0.05 radii of the wire are refused, because the real answer there depends on the thickness.
The formulas are standard. NASA’s report states that its forms are exact everywhere outside the conductor, and uses $k^2$ as the argument. Our check with a polygon of 4000 pieces agrees at $\rho=R/2$, $z=0.3R$ to within one part in a million. These are calculations; no measured field of a loop is shown.`,
      viz: fieldsViz,
    },
  ],
};
