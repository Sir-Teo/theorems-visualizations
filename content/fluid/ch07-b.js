import { scallopViz, cornerViz, paradoxViz } from './ch07b.viz.js';

const ACHESON = 'Acheson, Elementary Fluid Dynamics, ch. 7 (syllabus guide; not read for this page)';

export default {
  collection: 'fluid', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Scallop theorem',
      deps: ['fluid-7.3'], see: ['mech-10.21', 'rel-7.5'], tags: ['Stokes flow', 'swimming', 'micro-organisms', 'reciprocal motion'], credit: 'Purcell, 1976–77 (lecture); full proof with body rotation: Ishimoto & Yamada, 2011',
      refs: [ACHESON, 'Purcell 1977, Am. J. Phys. 45, 3–11', 'Lauga, Life around the scallop theorem, 2011', 'Ishimoto & Yamada 2011', 'Avron & Raz 2007', 'Lauga 2007, Continuous breakdown of Purcell’s scallop theorem with inertia (abstract, introduction and end)', 'Giraldi, Martinon & Zoppello 2014', 'Becker, Koehler & Stone 2003, J. Fluid Mech. 490, 15–35 (abstract only)', 'Qiu et al. 2014, Nature Communications (abstract only)'],
      links: { purcell: 'https://hedberg.ccnysites.cuny.edu/PHYS351/FALL-2024/docs/Purcell_life_at_low_reynolds_number_1977.pdf', review: 'https://arxiv.org/pdf/1011.3051', proof: 'https://arxiv.org/pdf/1107.5938', threeLinks: 'https://arxiv.org/pdf/0712.2047', design: 'https://arxiv.org/pdf/1412.8133', inertia: 'https://arxiv.org/pdf/0706.3652' },
      statement: String.raw`A body swims by changing its shape. Call a stroke **reciprocal** if it goes through a series of shapes and then back through the same shapes in the opposite order, at any speeds.
Suppose that one swimmer is alone in a Newtonian fluid at rest far away, that no outside force or torque acts on it, and that the inertia of fluid and body can be neglected. Then after every reciprocal stroke it is back in the **same place, facing the same way**.
A body with a single hinge has only one way to change its shape, so all its closed strokes are reciprocal: it cannot swim. With two hinges a stroke can go round a loop of shapes. A stroke that is not reciprocal is *necessary* for swimming, but not sufficient.`,
      idea: String.raw`Without inertia the forces on the swimmer cancel at each moment. Stokes’ equations are linear, so its velocity is proportional to the rate at which its shape changes:
$$(V,\Omega)=A(\text{shape})\,\frac{d(\text{shape})}{dt}.$$
Multiply by $dt$ and time drops out. Each small change of shape gives a small step that depends on the shapes alone; the opposite change undoes it exactly. Retrace the path and all steps are undone, last one first.
For a loop there is nothing to undo the steps. For small strokes the shift is proportional to the area that the loop encloses in the plane of shapes. It also needs a drag that depends on direction: a thin link resists nearly twice as much when pushed sideways as when pulled along its length.`,
      caption: String.raw`**One hinge:** the hinge and the common centre move during the stroke, yet both return. Change the timing: the curve of place against shape stays the same. Switch on the other fluid and the cycles no longer close; set the times to 1 : 1 and they close again. **Two hinges:** the square loop moves the swimmer. Choose “there and back”, then “your own corners” and drag them, or press the button that puts corner 4 on corner 2. Go back to the square loop and set the drag ratio to 1: no shift either. **Which way, how far:** raise the swing past 110° and the swimmer goes the other way.`,
      scope: String.raw`The links are thin rods with drag of their own only (resistive-force theory); the flow that one link makes at another is ignored, and the ratio 2 is the limit for very thin rods. The numbers, also the reversal near 110°, belong to this model with arms of length 1 and a middle link of 2. Purcell asked which way such a swimmer goes; Becker, Koehler and Stone (2003) found that it depends on the size of the stroke and the lengths of the links.
The second fluid is our own toy: its drag per length falls by the factor $(1+u^2/u_0^2)^{-0.4}$, with $u_0$ = 0.3 arm lengths per unit of time and 4 units per cycle. Qiu and colleagues (2014) built a real swimmer with one hinge that moves in fluids whose viscosity depends on the rate of shear.
Other ways out are inertia, a neighbour, and flexible or rotating parts. Many bacteria turn stiff helices, which is not a reciprocal motion. Real scallops are no example: they swim at high Reynolds number by squirting water. Ishimoto and Yamada call the proof in the lecture “only schematic”.`,
      viz: scallopViz,
    },
    {
      num: '7.6', kind: 'Phenomenon', name: 'Moffatt corner eddies',
      deps: ['fluid-7.1'], see: ['fluid-4.14'], tags: ['Stokes flow', 'corner', 'eddies', 'self-similarity'], credit: 'Dean & Montagnon, 1949 (complex exponents, critical angle); Moffatt, 1964 (infinite sequence of eddies)',
      refs: [ACHESON, 'Moffatt 1964, J. Fluid Mech. 18, 1–18 (abstract only)', 'Taylor-West & Hogg 2022, J. Fluid Mech. 941, A64', 'Kalita, Biswas & Panda 2017', 'Rayleigh 1893, Phil. Mag. 36, 354–372', 'Dean & Montagnon 1949, Proc. Camb. Phil. Soc. 45, 389–394 (abstract only)'],
      links: { moffatt: 'https://doi.org/10.1017/S0022112064000015', corner: 'https://people.maths.bris.ac.uk/~maajh/PDFPapers/JFMVPCorner.pdf', objection: 'https://arxiv.org/pdf/1604.04360', rayleigh: 'https://zenodo.org/records/1885779/files/article.pdf' },
      statement: String.raw`Two fixed walls meet at the full angle $2\alpha$. Slow flow between them is driven from far away, across the line that halves the angle. Near the tip the stream function is
$$\psi\approx\Re\bigl[A\,r^{\lambda}f(\theta)\bigr],$$
where $r$ is the distance from the tip and $\lambda$ is the leading solution of
$$\begin{aligned}\sin\bigl(2(\lambda-1)\alpha\bigr)&\\+(\lambda-1)\sin2\alpha&=0.\end{aligned}$$
If $2\alpha<146.3^\circ$, $\lambda=\lambda_r+i\lambda_i$ is complex. Then $\psi$ changes sign infinitely often as $r\to0$: the corner holds an **infinite sequence of eddies**, each turning against the last. From one to the next,
$$\begin{aligned}\text{size falls by }&e^{\pi/\lambda_i},\\ \text{speed falls by }&e^{\pi(\lambda_r-1)/\lambda_i}.\end{aligned}$$
Above $146.3^\circ$ the leading $\lambda$ is real and there are no eddies.`,
      idea: String.raw`Slow flow has no length of its own, and a sharp corner has none either. So the solution near the tip can only be a power of $r$. No slip on both walls decides which power. In a narrow corner no real power fits. A complex one oscillates, since
$$r^{\lambda}=r^{\lambda_r}e^{i\lambda_i\ln r},$$
and it oscillates evenly in $\ln r$, not in $r$. Equal steps in $\ln r$ are equal *factors* in $r$: this is why the eddies are copies of each other. The large power $\lambda_r$ makes each copy very much weaker.
No inertia is needed. Rayleigh saw in 1893 that eddies would survive “even though the motion were made infinitely slow”.`,
      caption: String.raw`**Look into the corner:** press “zoom in by one eddy”. The same picture returns, turning the other way, while the flow has weakened by the factor in the readout. The colours fade as the flow weakens. Widen the angle: the eddies shrink faster and are gone from 147° on. **When do they vanish?** Each band is one eddy; follow the bands down to the critical angle, then change the kind of corner. **How many are real?** Take the vessel’s angle and the speed, and count the eddies that dye could show.`,
      scope: String.raw`“Infinite” is a statement about Stokes’ equations and a perfectly sharp corner. $2\alpha$ is the full angle; many papers quote half of it, 73°. For flow that is a mirror image of itself about the middle line the limit is 159.1°, and for a wall that meets a flat free surface it is 79.6°. The distance scale and the strength of eddy 1 are set by the flow outside.
**A dispute.** Kalita, Biswas and Panda (2017) hold that the sequence is “at most finite”, because a fluid is made of molecules. That is a limit on real fluids, not an error in the ideal solution, whose sign changes can be written down. In the last mode we take density 1,000 kg/m³, 20 °C, a dye molecule of radius 0.5 nm that spreads at the Stokes–Einstein rate, and the edge of the fluid picture at 3 nm; these are our choices. An eddy is called visible if it turns faster than dye spreads across it. In a paste with a yield stress the tip stands still, and only finitely many eddies exist (Taylor-West and Hogg, 2022).`,
      viz: cornerViz,
    },
    {
      num: '7.7', kind: 'Paradox', name: 'Stokes’ paradox',
      deps: ['fluid-7.1'], see: ['fluid-4.8', 'fluid-6.5'], tags: ['Stokes flow', 'cylinder', 'logarithm', 'Oseen'], credit: 'Stokes, 1851; Oseen, 1910 (remedy); Lamb, 1911 (drag of a cylinder)',
      refs: ['Kundu, Fluid Mechanics, §9.6 (syllabus guide; not read for this page)', ACHESON, 'Stokes 1851, Trans. Camb. Phil. Soc. IX, sections 42–45 and the passage on the cylinder', 'Veysey & Goldenfeld 2007, pp. 22–33', 'University of Oxford, B5.3 Viscous Flow, lecture notes', 'Oseen 1910 (read in the extract translated at MacTutor)', 'Lamb 1911 (not read; known from Veysey & Goldenfeld)'],
      links: { stokes: 'https://www3.nd.edu/~powers/ame.60635/stokes1851.pdf', history: 'https://arxiv.org/pdf/physics/0609138', oseen: 'https://mathshistory.st-andrews.ac.uk/Extras/Oseen_Stokes_paradox/', notes: 'https://www.maths.ox.ac.uk/system/files/attachments/B5.3%20Viscous%20Flow.pdf' },
      statement: String.raw`Let a stream of speed $U\neq0$ pass a fixed body in fluid without boundaries, and let the fluid stick to the body. For a sphere Stokes’ equations have a solution. For a long **cylinder** across the stream they have **none**.
Every slow flow round the cylinder that sticks to its surface and grows no faster than a logarithm has, averaged round a ring of radius $r$, the speed
$$\bar u(r)=\frac{F}{4\pi\mu}\,\ln\frac ra ,$$
where $F$ is the force per unit length, $\mu$ the viscosity and $a$ the radius. If $F=0$ the fluid is at rest everywhere; if not, the speed grows without limit. No $F$ gives $U$ far away.
Oseen’s equation, which keeps part of the inertia, has a solution. For small $Re=2aU/\nu$ its force is (Lamb)
$$F\approx\frac{4\pi\mu U}{\tfrac12-\gamma-\ln(Re/8)},$$
with $\gamma=0.5772$.`,
      idea: String.raw`The force on the body is passed on through every ring around it. In space, the area of a sphere of radius $r$ grows like $r^2$, so the stress falls like $1/r^2$ and the disturbance dies like $1/r$. In a plane, a ring grows only like $r$; the stress falls like $1/r$, and adding it up gives a logarithm.
By hand: $\psi=f(r)\sin\theta$ leaves $f=A/r+Br+Cr\ln r+Dr^3$. A uniform stream needs $C=D=0$, and then sticking to the surface forces $A=B=0$.
The way out is far away. However slow the stream, inertia is as large as viscosity at a distance of about $2a/Re$, that is $\nu/U$, and beyond. There Stokes’ equations are the wrong equations, and Oseen’s term $\rho(\mathbf U\cdot\nabla)\mathbf u$ stops the logarithm.`,
      caption: String.raw`On the map each ring is ten times farther out. **Try to match:** press “make the outer ring move at U”, then look further out: the match is lost. Choose the sphere, press again and look out as far as you like. **In a tank:** a solution always exists. Widen the tank, first with the sphere, then with the cylinder: one force settles, the other keeps falling. **Keep some inertia:** lower the Reynolds number. The region where Stokes’ flow (dashed grey) holds grows, yet the speed always returns to $U$.`,
      scope: String.raw`The paradox needs all its conditions: no boundary far away, $U\neq0$, and no slip. The sum without $D$ is what the page varies; the $r^3$ term grows even faster. Tank here means that the uniform stream is imposed on a distant ring; its force is the tank’s, not “the” force on a cylinder. The Oxford notes prove the case $f(r)\sin\theta$ and state the general one.
The last map is Lamb’s approximate solution of Oseen’s equation. It misses zero speed on the cylinder by up to 2.6% of $U$ at $Re=0.2$, and far less below. It is not a solution of the Navier–Stokes equations, and Lamb’s formula is only the leading term for small $Re$; at $Re=1$ it can no longer be trusted. We had no open table of measured forces to test it.
Stokes concluded in 1851 that the cylinder drags along ever more fluid. Veysey and Goldenfeld call this inference wrong, since steady flows exist once inertia is kept; for the equations Stokes used, the growth is right. Sources date the full solution, by joining a near and a far flow, to 1955 or 1957. A milder form for the sphere, where the *second* step fails, is named after Whitehead (1889).`,
      viz: paradoxViz,
    },
  ],
};
