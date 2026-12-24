// Electromagnetism, chapter 8, part d: lessons 8.13–8.15 (diamagnetic levitation, magnetic shielding, Meissner effect).
import { levitationViz, shieldViz, meissnerViz } from './ch08d.viz.js';

const HULL = 'https://zenodo.org/records/1235722/files/article.pdf', DERBY = 'https://arxiv.org/pdf/0909.3880';

export default {
  collection: 'em', chapter: 8,
  items: [
    {
      num: '8.13', kind: 'Phenomenon', name: 'Diamagnetic levitation',
      deps: ['em-8.2', 'em-2.16'], see: ['em-7.13', 'em-8.15'], tags: ['levitation', 'stability', 'diamagnetism'],
      credit: 'Braunbek, 1939 (known here from Hull); Berry & Geim, 1997',
      refs: ['Berry & Geim 1997, Of flying frogs and levitrons', 'Hull 2000, Superconducting bearings, section 3', 'Muon g−2 collaboration 2021 (value for water)', 'Derby & Olbert 2009 (field of a coil)', 'Feynman II ch. 34 (syllabus guide; not read for this page)'],
      links: { frogs: 'https://michaelberryphysics.files.wordpress.com/2013/07/berry285.pdf', bearings: HULL, water: 'https://arxiv.org/pdf/2104.03201', coil: DERBY },
      statement: String.raw`A small body of density $\rho$ and volume susceptibility $\chi$, with $|\chi|\ll1$, has in a steady field the energy per volume
$$u=\rho gz-\frac{\chi}{2\mu_0}B^2,$$
with $z$ the height, $g$ the acceleration of gravity and $\mu_0$ the magnetic constant. A diamagnet ($\chi<0$) is pushed towards weak field. On the vertical axis of a round coil let $B'$ be the change of $B$ per metre of height, and $B''$ that of $B'$. The body is balanced where
$$B\,B'=-\frac{\mu_0\rho g}{|\chi|}.$$
The balance is stable if both conditions hold:
$$\begin{aligned}B'^2+B\,B''&>0&&\text{(vertical)},\\B'^2-2B\,B''&>0&&\text{(sideways)}.\end{aligned}$$
Near the top end of a long coil of radius $a$ this zone runs from $0.258a$ below the end to $0.204a$ above it. A **paramagnet** ($\chi>0$) cannot float stably at any place free of currents and magnets.`,
      idea: String.raw`Earnshaw’s theorem (2.16) speaks of fixed charges and fixed magnets. Here the moment is induced: it grows with the field and always opposes it. So the energy follows $B^2$, not a component of $\mathbf B$.

In empty space every component of $\mathbf B$ obeys Laplace’s equation. Therefore
$$\nabla^2B^2=2\sum_{i}|\nabla B_i|^2\ge0.$$
$B^2$ can have a lowest point in free space, but no highest point. Diamagnets seek the lowest, so they may be held. Paramagnets seek the highest: the curvatures of their energy never add up to more than zero, and at least one direction leads away. On the axis the sum is $3B'^2$, up to a factor.

Gravity shifts the balance but adds no curvature. Since weight and magnetic force both grow with volume, only $|\chi|/\rho$ and the field count, not the mass. For water ($\chi=-9.03\times10^{-6}$) one needs $|BB'|\approx1{,}365$ T²/m.`,
      caption: String.raw`**Let a bead go:** the bead starts at rest at the gold ring; drag it or use the sliders. Lower its susceptibility: the two balance points in the chart run together at the lower edge of the zone and vanish, and the bead falls. Raise it instead: the balance climbs above the zone, and the bead goes out over the rim. Then go back to 9.03 and lift the start to 15 mm, or move it 15 mm off the axis: the pocket is small, and the bead may miss it. **Why not a paramagnet:** switch the sign. All three curvatures turn over. Move the balance point: you can mend one direction, never all. **Where the zone lies:** shorten the coil and the zone moves up. At the shortest setting it runs from 0.358 to 0.613 radii above the top end; for a single ring it would be 0.378 to 0.632 radii above the centre. The last chart sets a prediction beside an experiment.`,
      scope: String.raw`Our coil is a thin even winding of 20 mm radius and 400 mm length (diameter ÷ length 0.1, the example of Berry and Geim); its field is computed exactly. The bead is a point with the density of water, 1,000 kg/m³. The damping of its motion is our choice; it changes the way and which starts are caught, not the balance. Contact with the wall ends a run. At fixed current, floating in this coil needs $|\chi|$ between 0.881 and 1.330 times the value that balances at the turning point of the slope $B'$.

In the Nijmegen magnet of 1997, with nested coils, the measured field gave a zone from 67.5 to 87.5 mm; a 3 mm plastic sphere was held between 69 ± 1 and 86 ± 1 mm. About 16 T in the middle was used, and a frog stayed up for as long as 30 minutes. It needs to be neither magnetic nor alive. The authors saw some paramagnets float too: rising paramagnetic air carried them. Hull reports the general rule, from Braunbek’s papers of 1939, which we did not read: static floating needs a material with $\mu_r<1$ (or $\varepsilon_r<1$).`,
      viz: levitationViz,
    },
    {
      num: '8.14', kind: 'Phenomenon', name: 'Magnetic shielding',
      deps: ['em-8.7', 'em-8.8'], see: ['em-3.7', 'em-8.15'], tags: ['shielding', 'permeability', 'boundary conditions'],
      credit: 'Rücker, 1894; Wills, 1899',
      refs: ['Rücker 1894, On the magnetic shielding of concentric spherical shells', 'Wills 1899 (first two pages read)', 'Bidinosti & Martin 2013, Passive magnetic shielding in gradient fields (section on tubes)', 'Altarev et al. 2014, A magnetically shielded room', 'Griffiths §6.4 (syllabus guide; not read for this page)'],
      links: { rucker: 'https://zenodo.org/records/2462222/files/article.pdf', wills: 'https://zenodo.org/records/1937770/files/article.pdf', tubes: 'https://arxiv.org/pdf/1310.8242', room: 'https://arxiv.org/pdf/1403.6467' },
      statement: String.raw`A closed shell of constant relative permeability $\mu_r$, with inner radius $r_1$ and outer radius $r_2$, stands in a uniform steady field. The field inside is uniform too, and weaker by the **shielding factor** $S=B_\text{outside}/B_\text{inside}$. For a hollow **sphere**
$$\begin{aligned}S=\frac1{9\mu_r}\Bigl[&(2\mu_r+1)(\mu_r+2)\\&-2(\mu_r-1)^2\,\frac{r_1^3}{r_2^3}\Bigr],\end{aligned}$$
for a long **tube** across the field
$$S=1+\frac{(\mu_r-1)^2}{4\mu_r}\Bigl(1-\frac{r_1^2}{r_2^2}\Bigr).$$
For a thin wall of thickness $t$ and large $\mu_r$ the tube gives $S\approx1+\mu_rt/2R$. So the field inside falls as $1/\mu_r$ only once $\mu_rt/R\gg1$.`,
      idea: String.raw`At each surface the part of $\mathbf B$ along the normal and the part of $\mathbf H=\mathbf B/\mu_0\mu_r$ along the surface carry on unchanged (8.8). In each region the field is a uniform part plus a dipole part. Two conditions at each of two surfaces fix the four unknown numbers, and the formulas follow.

The shell does **not** block the lines: they have no ends. It offers them an easier way round. A good shell even draws in more flux than would cross its place: twice as much for a tube, three times for a sphere. A thin wall must carry it all, so $B$ in the metal reaches about $2R/t$ times the outside field (tube) or $1.5R/t$ (sphere). The small $H$ that drives it is what leaks inside.

Extra thickness soon helps little: the outer layers already carry the flux. However thick the wall, $S$ stays below about $2\mu_r/9$ for a sphere and $\mu_r/4$ for a tube, if $\mu_r$ is large. Air between two walls helps if each wall shields well by itself: the inner one then meets a field that the outer one has already weakened.`,
      caption: String.raw`**Better metal:** raise the permeability from 1. At first little happens; then the lines crowd into the wall and the blue curve settles on the dashed $1/\mu_r$ line. Thin the wall: the curve reaches that line later. The pink curve is a wall of 0.1% of the radius: at $\mu_r=1{,}000$ it still lets 60% through (sphere) or 67% (tube). **More metal:** thicken the wall and watch the curve flatten under its ceiling. The purple dots are Rücker’s numbers. **The same thickness in layers:** follow the blue line from right to left through the walls. $B$ jumps up in the metal and comes out lower. Take a permeability of 20,000, then add walls or widen the air gap; the total thickness of metal stays the same. At a permeability of 100 splitting changes little, and with four walls far apart it even loses.`,
      scope: String.raw`Exact for a perfect sphere or an endless tube, a steady uniform field and one constant $\mu_r$. Real $\mu_r$ changes with the field and with the metal’s history. The formula knows no saturation: the readout says how many times the outside field the metal must carry. Remanent magnetism, joints, doors and the open ends of real tubes are left out too, so real shields fall short of these numbers. For scale: one transportable room with two layers was measured at about 300 for steps of a few microtesla and slow changes below 0.01 Hz; for a room with seven layers in Berlin the same paper quotes about 75,000.

Rücker’s table (1894) is a calculation from the form for large $\mu_r$, not a measurement; the exact values are 61, 109, 147, 175 and 195. In layers only the total thickness stays the same. The outer walls are wider, so they hold more metal: up to about 2.2 times as much for four spherical walls 30 mm apart, 1.45 times for tubes. Strength of $B$ along the way out is a root-mean-square over all directions. A Faraday cage (3.7) works differently: there free charges cancel the field.`,
      viz: shieldViz,
    },
    {
      num: '8.15', kind: 'Phenomenon', name: 'Meissner effect: superconductors expel flux',
      deps: ['em-8.7', 'em-8.2'], see: ['cm-6.2', 'em-8.13', 'em-8.5'], tags: ['superconductivity', 'diamagnetism', 'flux pinning', 'levitation'],
      credit: 'Meissner & Ochsenfeld, 1933',
      refs: ['Brandt 1995, The flux-line lattice in superconductors (sections 1 and 8, figures 3 and 12)', 'Hirsch 2025, The Meissner effect in superconductors (history; one view)', 'Prozorov & Kogan 2018, Effective demagnetizing factors', 'Derby & Olbert 2009 (moment of the magnet)', 'McFadden et al. 2025 (niobium)', 'Hull 2000, Superconducting bearings', 'Meissner & Ochsenfeld 1933 (not read; known from Hirsch and Brandt)', 'Purcell ch. 11 (syllabus guide; not read for this page)'],
      links: { review: 'https://arxiv.org/pdf/supr-con/9506003', history: 'https://arxiv.org/pdf/2510.17805', shapes: 'https://arxiv.org/pdf/1712.06037', niobium: 'https://arxiv.org/pdf/2511.02913', bearings: HULL, magnet: DERBY, note1933: 'https://link.springer.com/article/10.1007/BF01504252' },
      statement: String.raw`Cool a pure type I superconductor below its critical temperature in a weak field: it **pushes the flux out**. Deep inside,
$$\mathbf B=0,\quad\mathbf M=-\mathbf H,\quad\chi=-1.$$
The result is the same if the field is applied after cooling. A metal with no resistance but no other law would do otherwise: it keeps whatever flux it had.

- **Depth:** near a flat face the field dies away as $e^{-x/\lambda}$, with $\lambda$ the London depth.
- **Shape:** in terms of the applied field $H_0$, a long rod along the field has $M=-H_0$, a sphere $M=-\tfrac32H_0$. The field at the sphere’s equator is $\tfrac32$ of the applied one, so flux enters it once
$$B_0=\mu_0H_0>\tfrac23B_c.$$
Here $B_c$ is the critical field, which ends superconductivity in such a rod. Between $\tfrac23B_c$ and $B_c$ the sphere is partly normal: the **intermediate state**.`,
      idea: String.raw`Zero resistance means no electric field inside, and by induction (chapter 9) no change of $\mathbf B$. That freezes flux; it cannot expel it. F. and H. London therefore **postulated** the stronger law
$$\nabla\times\mathbf J=-\frac{\mathbf B}{\mu_0\lambda^2}.$$
With Ampère’s law it gives $\nabla^2\mathbf B=\mathbf B/\lambda^2$: currents in a skin of depth $\lambda$ cancel the field farther in. The state then depends only on temperature and field, not on the way there.

Does a magnet float above it? A flat surface free of flux acts like a mirror: the image repels the magnet, whatever its place along the surface. So it is held up and down, but **not sideways**. A bowl-shaped surface can hold it. So can a type II superconductor, which lets flux in as thin lines above a lower critical field. Where defects **pin** these lines, they pull the magnet back. That is the usual shop demonstration with YBCO, and it is not the plain Meissner effect.`,
      caption: String.raw`**Cooled in the field or before it:** take the steps with the slider, for both orders. After step 2 the superconductor looks the same each time; the perfect conductor does not. After step 3 it may even stay behind as a magnet. Then raise the applied field above 0.56 at step 2: the sphere no longer gets all flux out, and what enters runs in normal layers. **How deep the field reaches:** thin the slab until it is no thicker than $\lambda$: the field passes almost unhindered. **Does a magnet float?** Without flux inside, push the magnet sideways: the energy is flat. Choose pinned flux: now it is a valley. Turn everything upside down: the pinned one can hang, if it was cooled close enough.`,
      scope: String.raw`The picture of the two spheres is an ideal: no surface energy, no trapped flux, $\lambda$ far smaller than the sphere, and a critical field that falls as $1-(T/T_c)^2$, a shape we assume. In the intermediate state each normal layer is drawn round one line of $B$, and the field outside is that of the average; the number and pattern of real layers are not computed. Cooling stops at $0.4\,T_c$. The perfect conductor is imagined: it loses its resistance at $T_c$ in any field. Real samples cooled in a field keep some flux unless they are very pure. For niobium a recent measurement gives $\lambda$ = 29.1 ± 1.0 nm, less than the often quoted 39 nm; its authors say pure niobium may be type I, which is not settled. The slab picture uses $\lambda$ alone and breaks down in very thin films.

The floating magnet has the moment (1.76 A·m²) and mass (12.1 g) of a cylinder 12.7 mm high and wide, but is treated as an upright point dipole over an endless plane. “Pinned” is the frozen-image model with perfect pinning. Close to the surface both are rough, and real forces are smaller.

Hirsch tells how the find of 1933 came by accident, in a study of currents in two wires. Hirsch also argues that standard theory does not explain **how** the flux gets out. That is a minority view; the usual reading is that the state without flux has the lowest free energy.`,
      viz: meissnerViz,
    },
  ],
};
