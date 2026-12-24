// Materials science, chapter 7, part c: 7.9 to 7.11. Views in ch07c.viz.js, models in ch07c.model.shared.js, measurements in ch07c.data.shared.js.
import { dendriteViz, memoryViz, ripeningViz } from './ch07c.viz.js';

const guide = (s) => `${s} (syllabus guide; not read for this page)`;
const NASA = 'https://ntrs.nasa.gov/api/citations/19720022818/downloads/19720022818.pdf';

export default {
  collection: 'mat', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Phenomenon', name: 'Shape-memory effect',
      deps: ['mat-7.7'], see: ['mat-3.11', 'mat-4.1', 'pchem-6.1'], tags: ['martensite', 'shape memory', 'superelasticity'], credit: 'Chang & Read, 1951 (gold–cadmium); Buehler & Wiley, US Naval Ordnance Laboratory (nickel–titanium)',
      refs: [guide('Porter–Easterling ch. 6'), 'Jackson, Wagner & Wasilewski 1972, 55-Nitinol: The Alloy with a Memory, NASA SP-5110', 'Frost and others 2025, stress–strain and strain–temperature data of a NiTi wire, Zenodo 16793880 (CC BY 4.0)', 'Hannequart, Benzarti, Caron & Peigney 2018, Characterization of a NiTi shape memory alloy wire, Zenodo 2393624 (CC BY 4.0)', 'Chang & Read 1951, Trans. AIME 191, 47 (not read; cited in the NASA report)'],
      links: { 'the alloy with a memory (NASA)': NASA, 'loops of one wire': 'https://zenodo.org/records/16793880', 'pull, load cycle and heat flow of another': 'https://zenodo.org/records/2393624' },
      statement: String.raw`Some alloys, such as NiTi, change on cooling from **austenite** to **martensite** by a shift of the lattice that can run back. Let such an alloy be bent while it is martensite.

- **Memory.** The strain is taken up by martensite layers that turn over from one lean to another. Heating gives every layer the same austenite lattice, so the shape set at high temperature returns. This holds only up to a limited strain; slip beyond it stays.
- **One way.** Cooling again does not bring back the bent shape.
- **Stress acts like cold.** It favours martensite. Near a given point the stress for the change rises in a straight line with temperature:
$$\sigma(T)\approx\sigma_0+b\,(T-T_0).$$
If the line of return lies above zero stress, the strain vanishes on release: **superelasticity**. If not, heating is needed: **shape memory**. It is one transformation, driven in two ways.`,
      idea: String.raw`**Why bending is cheap.** Cold martensite consists of layers that lean in different directions, so that the lean cancels. A small stress turns layers over; bonds need not be broken as in slip. In the measured pull at 25 °C, strain rises from about 1% to 3% at only 90 to 107 MPa.

**Why heating restores the shape.** A martensite layer of either lean has only one austenite lattice to return to. The atoms have kept their neighbours, so each finds its old place. What is remembered is therefore the *austenite* shape. It is set by clamping the piece in the wanted form during a hot treatment, about 480 °C (900 °F) in the NASA report.

**Why a slope.** Austenite and martensite are in balance on a line in the plane of stress and temperature, just as two phases are on a line of pressure and temperature. For this wire the pulls at 23 and 80 °C give 5.2 MPa/K for the way out and 6.4 MPa/K for the way back.

**A test of the map.** A cycle under constant stress crosses the same lines sideways. If the map is right, its half-way temperatures must fall on lines that were drawn without it.`,
      caption: String.raw`**Bend, let go, heat:** go through the five steps in order. Watch the layers turn over, become squares, and lean both ways once more when cooled. Set another shape in the furnace: heating always leads back to it. Heat only to 45 °C: part of the bend remains. Now bend to 12%, let go and heat to 80 °C: the red slip stays. **Pull at one temperature:** move the temperature. At 23, 40 and 80 °C compare the drawn loop with the measured one; 40 °C was not used to draw the lines. Then go below −13 °C: the lower plateau has sunk to zero, and the strain stays. **Cool and heat under load:** step through the stresses. The dashed lines are the prediction from the pulls. It is good at 600 MPa and poor for cooling at 400 MPa.`,
      scope: String.raw`**What is computed.** The bent wire is 0.50 mm thick. Each fibre follows the measured cold pull (up to 6.6% strain; beyond that we let the extra strain stay). The share of austenite at each temperature is the share of the heat-flow peak passed on heating without load, from our own baseline. The limit of 7% is our choice: the NASA report gives full recovery up to 6 to 8% for most compositions and sizes. Tension and compression are treated alike, which real NiTi does not do exactly. The lattice is a sketch with two kinds of layer; real martensite has more.

**The map.** The loops are drawn with flat plateaus, a fixed length of 5.6% and two stiffnesses that we fitted by eye. Stresses are read at 4% strain. The lines miss the half-way points at 600 to 800 MPa by up to 9 K, and the cooling points at 500 and 400 MPa by 22 and 37 K. We do not know why. An intermediate phase, a sluggish start or a curved line are possible.

**Two steps.** On cooling, the second wire gives heat in two peaks, near 34 °C and −5 °C, and on heating in one, near 48 °C. The first peak is probably the intermediate R phase; that is our reading, not a statement of the file. After the bend our wire is therefore cooled well below room temperature.

**The second wire** has another treatment and perhaps another composition; the two records do not say enough to tell which matters. Its 128 MPa curve comes from one of three strain gauges; another read about 1.2% more.

**Not shown.** Training can make a piece remember a cold shape too (two-way effect; general knowledge, not in the sources above). Repeated cycles change the loop. NiTi was not the first: gold–cadmium was described earlier.`,
      viz: memoryViz,
    },
    {
      num: '7.10', kind: 'Model', name: 'Ostwald ripening (LSW coarsening)',
      deps: ['pchem-4.12', 'mat-2.6'], see: ['mat-4.9', 'mat-4.10', 'mat-7.1'], tags: ['coarsening', 'precipitates', 'diffusion'], credit: 'Lifshitz & Slyozov, 1961; Wagner, 1961',
      refs: [guide('Porter–Easterling ch. 5'), 'Ó Náraigh & Gloster, arXiv 1911.03386 (derivation, pp. 5–12)', 'NASA overview of the Coarsening in Solid–Liquid Mixtures experiments, NTRS 20140009204', 'Vikram and others 2025, data from Ultra-Slow Coarsening in Precipitation-Strengthened Refractory High-Entropy Alloys, Zenodo 17014208 (CC BY-SA 4.0)', 'Lifshitz & Slyozov 1961; Wagner 1961 (not read; known from the sources above)'],
      links: { 'the theory (Ó Náraigh & Gloster)': 'https://arxiv.org/pdf/1911.03386', 'experiments in weightlessness (NASA)': 'https://ntrs.nasa.gov/api/citations/20140009204/downloads/20140009204.pdf', 'radii and micrographs of the alloys': 'https://zenodo.org/records/17014208' },
      statement: String.raw`Precipitates of one kind sit in a matrix, and their total volume no longer changes. Around a small particle the matrix holds more solute than around a large one. So solute flows from small to large: small particles dissolve, large ones grow. **They need not touch.**

If diffusion through the matrix is the slowest step and the particles are few and round, then in scaled units
$$\frac{dR}{dt}=\frac1R\left(\frac1{\langle R\rangle}-\frac1R\right).$$
A particle of exactly mean size stands still. At late times
$$\langle R\rangle^3-R_0^3=K\,t,$$
and the sizes, divided by their mean, settle to one fixed shape with nothing above 1.5 times the mean.

If instead the step across the interface is the slowest, the *square* of the mean grows in proportion to time.`,
      idea: String.raw`**The critical size.** The matrix has one common level of solute. A particle whose own level is higher loses; one whose level is lower gains. Constant total volume fixes the common level. For diffusion the dividing size is then exactly the mean radius.

**Why a cube.** A mean radius $R$ sets both the difference in solute, about $1/R$, and the distance, about $R$. So $dR/dt\sim1/R^2$, and $R^3$ grows evenly. Without the distance, as in the interface case, $dR/dt\sim1/R$ and $R^2$ grows evenly.

**Where 4/9 and 3/2 come from.** Follow $u=R/\langle R\rangle$. Let $\langle R\rangle^3$ grow at rate $K$. Then $u$ stands still where
$$u-1=\tfrac K3\,u^3.$$
With small $K$ some particles would run ahead for ever, with large $K$ all would vanish. Only when the two roots just meet does the system last: $K=\tfrac49$, $u=\tfrac32$.

**The same argument** for the interface case gives a largest size of 2 times the critical and $\langle R\rangle^2$ growing at $\tfrac{32}{81}$.`,
      caption: String.raw`**A cut through the alloy:** move time on. Red particles vanish, blue ones take over, while the volume stays. The field keeps its size; it empties because few particles are left. Plot ⟨R⟩, ⟨R⟩² and ⟨R⟩³: only one runs straight. Change the slowest step: now it is another. Start with two sizes: the mean jumps, then pauses until the large ones begin to feed on each other. **The sizes:** from a nearly equal start the bars grow into the green shape, with its tail towards *small* sizes. From a spread-out start they come near it only slowly. **Two real alloys:** press “best line” for each rule and compare the misses. Then look at the pictures. With zirconium the particles stay round and the cube fits best. Without it they become rods by 1,000 h, and the cube fits worse. The law was made for spheres, so shape is one possible reason.`,
      scope: String.raw`**The law’s conditions.** Vanishing amount of precipitate, spheres, one common solute level, late times. The run obeys the first three by construction and shows how long “late” can take: from a spread-out start the slope is still above 4/9 when 99% of the particles are gone. The largest size at the end depends on the finite number of particles.

**The run.** 12,000 particles at evenly spaced ranks of the starting distribution, so chance plays no part. Total volume drifts by about 1%. The cut shows a thin plane through a block with 10% precipitate; positions do not influence the growth, and two particles may overlap. A cut shows most particles smaller than they are.

**Weightless tests.** Tin particles in liquid lead–tin were ripened on the Space Shuttle and the Space Station. The constant expected from separately measured properties is 1.1 µm³/s. With 10% solid the particles were still in the transient stage. From 15% upwards a steady state was reached. At 15% rate and sizes were close to theories that allow for the finite amount; at 30%, where particles touch, the rate was about twice the predicted one.

**The alloys** are Ta–Mo–Ti–Cr–Al, aged at 1,000 °C. They break the first condition: in the pictures roughly a third of the area is dark (28 to 41% by our automatic threshold, blurred deeper particles included), far from “few”. Theories for finite amounts keep the cube law but with a larger $K$. The bars are the quoted standard deviations. Four means cannot settle an exponent: with zirconium the cube misses by 0.7 nm, the fourth power by 1.1 nm. Our cube line has $K$ = 49 nm³/h; the authors’ table lists 48. Without zirconium the fourth power happens to fit better, which does not make it a law. The particles without zirconium are measured in a way the files do not explain.

**Pictures:** Vikram and others, cut and rescaled by us, CC BY-SA 4.0. Dark: precipitate. The strip under the original 1,000 h picture without zirconium carries another sample name (CrYN_10sccmN2). We follow the file name and the record, but the rods rest on this one picture.`,
      viz: ripeningViz,
    },
    {
      num: '7.11', kind: 'Phenomenon', name: 'Constitutional supercooling and dendritic growth',
      deps: ['mat-6.3', 'pchem-10.2'], see: ['mat-2.6', 'mat-6.1', 'mat-7.10'], tags: ['solidification', 'instability', 'dendrites'], credit: 'Tiller, Jackson, Rutter & Chalmers, 1953; Mullins & Sekerka, 1964; Kobayashi, 1993 (phase field)',
      refs: [guide('Porter–Easterling ch. 4'), 'The criterion of planar instability in alloy solidification, arXiv 2210.15123 (p. 2 and Table 1)', 'Van Vaerenbergh, Coriell & McFadden, Morphological stability of a binary alloy, NISTIR 6586', 'Melendez & Beckermann 2012, dendrite tip growth in succinonitrile–acetone, J. Crystal Growth 340, 175', 'Li & Beckermann, dendrite tip growth, NTRS 20030060524', 'Isothermal Dendritic Growth Experiment, NTRS 19990040285', 'arXiv 1412.3197 (a student report on Kobayashi’s model)', 'Tiller and others 1953; Mullins & Sekerka 1964; Ivantsov 1947; Kobayashi 1993 (not read; known from the sources above)'],
      links: { 'the criterion, and aluminium–copper values': 'https://arxiv.org/pdf/2210.15123', 'stability of the front (NIST)': 'https://nvlpubs.nist.gov/nistpubs/Legacy/IR/nistir6586.pdf', 'succinonitrile values and dendrite tips': 'https://beckermann.lab.uiowa.edu/sites/beckermann.lab.uiowa.edu/files/2023-10/Melendez2012.pdf', 'tip constant, earlier view': 'https://ntrs.nasa.gov/api/citations/20030060524/downloads/20030060524.pdf', 'dendrites in orbit': 'https://ntrs.nasa.gov/api/citations/19990040285/downloads/19990040285.pdf', 'the crystal model': 'https://arxiv.org/pdf/1412.3197' },
      statement: String.raw`An alloy with solute content $C_0$ freezes at a steady speed $V$ into melt with temperature gradient $G$. The solid takes up only the share $k<1$ of the solute (6.3); the rest piles up ahead over a distance of about $D/V$ and lowers the freezing point there. Let
$$\Delta T_0=\frac{|m|\,C_0\,(1-k)}{k},$$
with $m$ the slope of the liquidus. If
$$\frac GV<\frac{\Delta T_0}{D},$$
the melt just ahead is **below its own liquidus**, although it is hotter than the front. This is **constitutional supercooling**. A bump then reaches into melt that wants to freeze.

The criterion holds for steady growth without flow. It says *whether*, not *how wide*: which ripple grows depends also on surface tension. Later the bumps can become cells and branched **dendrites**.`,
      idea: String.raw`**Two slopes.** Right at the front the melt is at its liquidus. Moving away, the melt warms with slope $G$. Its liquidus rises too, since solute thins out, with the starting slope $\Delta T_0V/D$. Whichever is steeper wins. That comparison is the whole criterion.

**The front as a judge of ripples.** A bump sheds solute sideways and gets rid of it more easily, which helps it. The temperature gradient and surface tension hold it back. Surface tension acts most on short ripples, the gradient on all. So only a band of wavelengths grows. Calculating this (Mullins and Sekerka) moves the *limit* by less than 1% in our two slow examples, but it adds the *length*.

**Why arms.** In a pure melt colder than its melting point the heat set free by freezing must flow away. A tip that sticks out loses heat to all sides and runs ahead. This makes a crystal split and branch, but in no fixed direction. A small preference of the lattice for some directions is enough to select straight arms.`,
      caption: String.raw`**The melt ahead:** in the blue zone the melt is below its own liquidus. Close it in three ways: a lower speed, a steeper gradient, or less solute. The green line in the chart of speed and gradient separates the two cases for the alloy you chose. **Which ripple grows:** take the first alloy, put the gradient back to 10 K/cm and the acetone to 0.5 mol%, and set the speed to 6 µm/s, about 50 times the limit. Move time on from 0: the finest bumps vanish, and ripples near the fastest length take over. Try single ripples of 5, 13 and 1,000 µm. Go back to random roughness and switch surface tension off: now the finest ripple wins, and no spacing is chosen. Switch it on again and go below the limit of 0.12 µm/s: all of them die. **Grow a crystal:** let time run with 4% preference, then with 0%. Without preference no arms appear: the crystal stays roundish, with a wavy edge. Lower the latent heat to 0.8: the solid fills in.`,
      scope: String.raw`**Values.** Succinonitrile (a transparent model substance) with acetone: $D$ = 1,270 µm²/s, $k$ = 0.103, $m$ = −2.45 K/mol%. An older paper of the same group has $m$ = −2.16, which raises the limit speed by 13%. Aluminium–copper: $D$ = 3,000 µm²/s, $k$ = 0.14, $m$ = −2.6 K per % by weight. At 10 K/cm and 0.5% acetone the limit is 0.119 µm/s.

**Ripples.** Linear theory with a fixed temperature gradient, no latent heat and no flow. It describes the first moments only; heights are stretched in the drawing. Very long ripples can swing while they fade; we then show the one that starts at full height. It does not say whether cells or dendrites follow. At very high speeds, metres per second here, surface tension makes the front stable again; the page does not go there.

**The crystal** is another model: a *pure* melt, in two dimensions and scaled units (Kobayashi’s phase field, computed by us on 200 × 200 cells). It has no solute and no imposed gradient, and thus cannot show the step from ripple to dendrite. A square grid prefers its own directions; the setting 0% is the check. On a grid twice as fine the picture for 4% is the same, but the tips run about 12% faster; for 0% the edge splits into lobes earlier, still with no lead for the axes.

**Tips.** For a needle in a pure melt, diffusion alone fixes only the product of speed and tip radius (Ivantsov). A second rule, $\sigma^*$ = const, picks the pair. With the usual 0.02 we get 187 µm/s and 13 µm for succinonitrile 1 K too cold. But the constant is not universal: Melendez and Beckermann measured about 0.02 near 0.1 K and 0.012 near 1 K, with no effect of up to 0.5% acetone. An earlier analysis of other data had found strong scatter in alloys. On Earth, flow in the melt speeds up slow dendrites by up to a factor of 2 below 0.5 K.`,
      viz: dendriteViz,
    },
  ],
};
