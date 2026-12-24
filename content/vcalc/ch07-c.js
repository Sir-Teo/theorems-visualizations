// Vector Calculus, chapter 7, part c: 7.9, 7.10, 7.11. Views in ch07c.viz.js, models and the NACA readings in ch07c.model.shared.js.
import { streamViz, potentialViz, cauchyViz } from './ch07c.viz.js';

const OSX = 'https://openstax.org/books/calculus-volume-3/pages/6-4-greens-theorem', CR = 'https://arxiv.org/pdf/2311.16649';

export default {
  collection: 'vcalc', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Concept', name: 'Stream function of a planar incompressible flow',
      deps: ['vcalc-7.2', 'vcalc-5.6'], see: ['fluid-1.7', 'fluid-1.4', 'vcalc-5.7', 'vcalc-3.6'], tags: ['stream function', 'flux', 'incompressible flow', 'simply connected'], credit: 'Joseph-Louis Lagrange, 1781 (the function); George Gabriel Stokes, 1842, and W. J. Macquorn Rankine, 1864 (its lines and fluxes)',
      refs: ['Marsden–Tromba §8.1 (syllabus guide; not read for this page)', 'OpenStax, Calculus Volume 3, section 6.4, source-free fields', 'J.-L. Lagrange, Mémoire sur la théorie du mouvement des fluides (1781), art. 21', 'G. G. Stokes, On the steady motion of incompressible fluids (1842), Papers vol. 1, pp. 3–4', 'W. J. M. Rankine, On plane water-lines in two dimensions, Phil. Trans. 154 (1864), pp. 369–371'],
      links: { 'source-free fields (OpenStax)': OSX, 'Lagrange 1781': 'https://fr.wikisource.org/wiki/M%C3%A9moires_extraits_des_recueils_de_l%E2%80%99Acad%C3%A9mie_royale_de_Berlin/M%C3%A9moire_sur_la_Th%C3%A9orie_du_mouvement_des_fluides', 'Stokes 1842': 'https://archive.org/download/mathphyspapers01stokrich/mathphyspapers01stokrich_djvu.txt', 'Rankine 1864': 'https://archive.org/download/philtrans02674838/02674838_djvu.txt' },
      statement: String.raw`Let $(u,v)$ be the velocity of a plane flow with continuous first derivatives on a **simply connected** region: an open region in one piece, without holes. Let its divergence be zero, $u_x+v_y=0$. Then there is a function $\psi$, the **stream function**, with
$$u=\frac{\partial\psi}{\partial y},\qquad v=-\frac{\partial\psi}{\partial x}.$$
It is unique up to a constant. Its differences are fluxes: for every path from $P$ to $Q$ in the region
$$\psi(Q)-\psi(P)=\!\int_P^Q\!\! u\,dy-v\,dx,$$
the volume that crosses the path each second, from the left of the walker to the right, for a layer one metre deep. The unit is m²/s. At each moment the contours of $\psi$ are the streamlines, wherever the velocity is not 0.`,
      idea: String.raw`**Why the path does not matter.** Two paths with the same ends enclose a region. By the flux form of Green’s theorem (7.2) the flux out through its edge is the integral of the divergence inside. With divergence 0, what comes in through one path leaves through the other. So fix $P$, and let $\psi(Q)$ be the flux across any path to $Q$. If the paths cross, the argument holds piece by piece.

**Why contours are streamlines.** Walk along the flow: nothing crosses your path, so $\psi$ stays the same. In formulas, $(u,v)\cdot\nabla\psi=u\,(-v)+v\,u=0$.

**Why crowded contours mean fast water.** The same flux passes between two contours everywhere. Where the gap is narrow, the speed must be high. The flux belongs to the *difference of the two values*, not to the distance on the page.

**Why holes matter.** Round a hole the flux need not balance, since the source may sit inside the hole. A source of strength $m$ has $\psi=m\theta/2\pi$, and $\theta$ grows by $2\pi$ on every turn. $\psi$ has one value at each point exactly when no net flux leaves any hole. Compare the potential $\varphi$ with $(u,v)=\nabla\varphi$: there it is circulation round a hole that does the damage (7.6).`,
      caption: String.raw`**Build ψ from flux:** the flow has rows of eddies, $\psi=\sin x\sin y$. Bend the two paths, and move $Q$ by hand or with the sliders. The curves on the right take different ways to the same end, and the end is $\psi(Q)-\psi(P)$. Put $Q$ on the contour through $P$: the flux is 0. Now raise the leak. The divergence is no longer 0 and the ends part. The difference is the divergence times the signed area between the paths, just as Green’s theorem says.

**Equal steps, equal flux:** slide the gate through the narrow part. It becomes shorter, the water faster, and the flux stays the same. Then slant it; it bends a little, to stay in its tube. “Mean speed through the gate” counts only the part of the velocity square to the gate. The curves on the right show ratios to an upright gate far upstream.

**A hole in the plane:** walk round a source. After one turn $\psi$ has grown by $m$. Then set the source to 0 and Γ to 1: now $\psi$ comes back and $\varphi$ does not. Move the centre beyond 1, so that the loop misses the hole: both come back. Move it to 0 again and cut the plane. The cut region is simply connected, and the walk that made the trouble is no longer allowed.`,
      scope: String.raw`**Signs.** Some books use $u=-\psi_y$, $v=\psi_x$. Then every flux here changes sign.

**Moments, not histories.** Contours of $\psi$ are streamlines at one instant. In steady flow particles follow them. In unsteady flow they generally do not: for $u=1$, $v=\cos(x-t)$, the streamline through the origin at $t=0$ is $y=\sin x$, but the particle released there moves along $y=x$ (see fluid-1.4). There are exceptions, such as a flow whose speed changes everywhere in the same proportion.

**The region.** “Simply connected” is enough, but not needed: with holes $\psi$ still exists if the flux out of each hole is 0, as for the vortex. The flow need not be free of rotation.

**The examples** are formulas, not measured flows. All fluxes are computed along the paths and gates by numerical integration, not read off from $\psi$. In the leaking flow the extra term is $(ax,0)$.

**History.** Lagrange, for flow that does not depend on time or height, sets the expression $p\,dy-q\,dx$ equal to $d\omega$, “sans qu’il soit nécessaire” that $p\,dx+q\,dy$ be integrable. In the article read here there is no name for $\omega$ and no flux. Stokes writes that $U$ = constant gives the lines of motion. Rankine states in words that $dU$ is the volume flowing each second along an elementary stream. Who first said “stream function” was not established for this page.`,
      viz: streamViz,
    },
    {
      num: '7.10', kind: 'Concept', name: 'Complex potentials for planar potential flow',
      deps: ['vcalc-7.9', 'vcalc-7.7'], see: ['fluid-4.5', 'fluid-4.7', 'fluid-4.8', 'fluid-4.9', 'fluid-4.15', 'em-3.18'], tags: ['complex potential', 'potential flow', 'Cauchy–Riemann equations', 'd’Alembert’s paradox'], credit: 'Jean le Rond d’Alembert, 1752 (the complex combination)',
      refs: ['Marsden–Tromba ch. 8 (syllabus guide; not read for this page)', 'OpenStax, Calculus Volume 3, section 6.4, fields both conservative and source-free', 'J. le Rond d’Alembert, Essai d’une nouvelle théorie de la résistance des fluides (Paris 1752), arts. 57–60, read in a rough machine transcription', 'W. J. Bursnall and L. K. Loftin Jr., NACA Technical Note 2463 (1951), pp. 1–6 and Figs. 2 and 3', 'A historical review of the Cauchy–Riemann equations and the Cauchy Theorem, arXiv:2311.16649, introduction'],
      links: { 'cylinder pressures (NACA TN 2463)': 'https://ntrs.nasa.gov/api/citations/19930081739/downloads/19930081739.pdf', 'd’Alembert 1752': 'https://archive.org/download/b30524271/b30524271_djvu.txt', 'history of the equations': CR, 'conservative and source-free (OpenStax)': OSX },
      statement: String.raw`Let a plane flow be **incompressible and irrotational**: $u_x+v_y=0$ and $v_x-u_y=0$, with continuous first derivatives, on a simply connected region. Then it has a potential $\varphi$ with $(u,v)=\nabla\varphi$, and a stream function $\psi$ (7.9). They satisfy the Cauchy–Riemann equations
$$\varphi_x=\psi_y,\qquad \varphi_y=-\psi_x ,$$
so with $z=x+iy$ the **complex potential** $w=\varphi+i\psi$ is holomorphic, and
$$\begin{aligned}w'(z)&=u-iv,\\ \text{speed}&=|w'(z)| .\end{aligned}$$
Conversely, every holomorphic $w$ gives such a flow. Where $w'\ne0$, the contours of $\varphi$ and $\psi$ cross at 90°. At a **stagnation point** where $w'$ vanishes to order $m$, neighbouring contours of the two families meet at $90°/(m+1)$. On a region with holes $w$ may have many values; $w'$ has one.`,
      idea: String.raw`**One function instead of two.** Both $\nabla\varphi$ and the pair $(\psi_y,-\psi_x)$ are the velocity. Set them equal, and you have the Cauchy–Riemann equations. So each holomorphic function is a flow. Any streamline may be taken as a wall, because no water crosses it. That is how the flow past a circle arises: for
$$w=U\Big(z+\frac{a^2}{z}\Big)$$
the circle $|z|=a$ is part of the contour $\psi=0$.

**Why 90°, and why not always.** Near a point with $w'\neq0$, $w$ acts like multiplication by a complex number: it turns and stretches, and keeps right angles. If $w-w_0\approx c\,(z-z_0)^{m+1}$, all angles are multiplied by $m+1$. The right angle between the families in the $w$-plane then comes from $90°/(m+1)$ in the flow. For $w=z^2$ at 0 that is 45°.

**A corner** filled by the fluid through the angle $\alpha$ is opened to a flat wall by $w=z^n$, $n=180°/\alpha$. The speed is $n\,r^{n-1}$. If $\alpha<180°$ it falls to 0 at the corner. If $\alpha>180°$ it grows without bound.

**No drag.** On the circle the speed is $2U|\sin\theta|$, the same in front and behind. By Bernoulli’s law, for steady flow of constant density, so is the pressure. Its push along the stream cancels: d’Alembert’s paradox.`,
      caption: String.raw`**Type your own w(z):** use $z$, $i$, numbers, + − * / ^, exp, log, sqrt, sin, cos, and conj, abs, re, im. Equal steps of φ and ψ cut the plane into small squares; the microscope shows them. Choose “corner” and put the probe at 0 with the sliders: there the speed is 0 and the families meet at 45°. Then choose “source”. The red dots mark where $\psi$ jumps by $2\pi$: a cut, not a wall. Last, choose “not holomorphic”: the Cauchy–Riemann equations fail, and away from 0 most crossings are not at 90°. Type conj(z): now every crossing is a right angle, and still φ and ψ do not belong to one flow.

**Speed at a corner:** start at 90° and go towards the corner. Then open the angle past 180° and do it again. On these scales the speed is a straight line, and its slope changes sign at 180°.

**Cylinder against measurement:** the points are pressures measured on a real cylinder. In front the higher Reynolds number follows the ideal curve well, the lower one less well. Behind, both leave it. Then add circulation: a sideways force appears, but no drag. Clockwise circulation lifts, for a stream from the left. At Γ = 4π the two points of rest meet, and beyond it one lies in the stream.`,
      scope: String.raw`**What a typed formula is not.** It gives a flow, but not one round a body of your choice: a body must be bounded by streamlines. A formula with conj, abs, re or im is in general not holomorphic. The page differentiates your formula by the usual rules and tests the equations at the probe, around it, and at about 6,000 points of the window. Rounding aside, the derivatives are exact; a finite number of points is still evidence, not a proof. Cells crossed by more than three contours of a family stay empty.

**Cuts.** log and sqrt jump across the negative real axis, by the usual choice. With circulation Γ round the cylinder $\varphi$ gains a multiple of Γ on each turn, so it needs a cut; $\psi$ does not. The shape does not fix Γ.

**Real flow.** The ideal fluid has no friction. A real stream separates from the cylinder, and the pressure behind does not recover. It cannot reach unbounded speed at a sharp edge either.

**The readings.** NACA Technical Note 2463, a 2-inch cylinder square to the stream, Reynolds numbers 200,000 and 377,000. We read Fig. 3 by eye, to about 0.03 in S. Rows of orifices 6 inches apart differ by up to about 0.1, so that is the fairer error. The thin lines only join the readings. Summing our readings gives drag coefficients of about 1.2 and 0.22. The report itself states about 0.18 for the smooth, higher range. The cylinder did not turn, so the readings say nothing about the case with Γ.

**History.** D’Alembert adds $\sqrt{-1}$ times one exact differential to another, and concludes that the sum depends on one complex combination of the coordinates. The review linked here names this book as the first place of the equations now called after Cauchy and Riemann.`,
      viz: potentialViz,
    },
    {
      num: '7.11', kind: 'Paper', name: 'Mémoire sur les intégrales définies … limites imaginaires',
      paper: { authors: 'Augustin-Louis Cauchy', year: 1825, title: 'Mémoire sur les intégrales définies, prises entre des limites imaginaires', venue: 'Paris: De Bure frères', url: 'https://archive.org/details/mmoiresurlesin00cauc' },
      introduces: ['rca-10.14'], deps: ['vcalc-5.5', 'pma-1.24'], see: ['vcalc-7.7', 'rca-10.42', 'rca-10.41'], tags: ['Cauchy', 'contour integral', 'residue', 'principal value'], credit: 'Augustin-Louis Cauchy, 1825',
      refs: ['A.-L. Cauchy, the memoir itself, pp. 1–22, read in a machine transcription and, for pp. 19–20, in page images', 'A historical review of the Cauchy–Riemann equations and the Cauchy Theorem, arXiv:2311.16649, pp. 24–27', 'H. P. Boas, Cauchy’s Residue Sore Thumb, arXiv:1701.04887, pp. 1–5 and the final evaluation'],
      links: { 'the memoir, scanned': 'https://archive.org/details/mmoiresurlesin00cauc', 'its text (machine transcription)': 'https://archive.org/download/mmoiresurlesin00cauc/mmoiresurlesin00cauc_djvu.txt', 'where the proof falls short': CR, 'Cauchy’s slip and the word residue (Boas)': 'https://arxiv.org/pdf/1701.04887' },
      statement: String.raw`What does an integral mean when its limits are complex numbers? Cauchy defines it as a limit of sums
$$\sum_k (z_{k+1}-z_k)\,f(z_k)$$
along points in which $x$ and $y$ both move one way only, from start to end. Such a path stays in the rectangle that has the two ends as corners. Then he shows:

(a) If $f$ stays finite and continuous in the rectangle, the integral **does not depend on the path**. His argument also uses the derivative $f'$.

(b) If $f$ is infinite at one point $a$ between two paths, and $\varepsilon f(a+\varepsilon)$ has a limit $R$ as $\varepsilon\to0$, the two integrals differ by $2\pi i R$, up to sign.

(c) An integral *through* that point is not determined. One of its values, the **principal value**, is the mean of the two.

Today $R$ is the **residue** of a simple pole, and (a) is a form of Cauchy’s theorem.`,
      idea: String.raw`**Why the path does not matter.** Move the path a little and keep its ends. The first-order change of the integral is itself an integral of an exact differential, which is 0 because the ends stay put. Cauchy uses the calculus of variations. Green’s theorem gives another way: the difference of the two paths is an integral over the region between them, and the Cauchy–Riemann equations make it 0 (7.7).

**Why a pole counts.** Close to $a$ the function is almost $R/(z-a)$. Its integral is $R$ times the change of $\log(z-a)$. On the way past $a$ the direction from $a$ to the walker turns by about $\pi$ if the path goes below it, and by about $-\pi$ if it goes above. The difference is $2\pi i R$. The straight path sees half of it: leave out equal gaps on both sides, and the angle does not change at all.

**Why gaps must be equal.** With a gap $\varepsilon$ before the pole and $k\varepsilon$ behind it, the value tends to the principal value minus $R\ln k$. Every $k$ gives another number, so Cauchy calls the integral indeterminate.

**A double pole** is different. For $1/z^2$ the residue is 0. Paths on both sides agree, and yet the path through 0 has an infinite integral. Cauchy’s own example is
$$f(z)=\frac{1}{z^2(1+z^2)}$$
from $-1-i$ to $1+i$ along the diagonal.`,
      caption: String.raw`**Two paths, same ends:** each path is two straight pieces. Drag its corner, or use its slider. Inside the shaded rectangle the paths are of Cauchy’s kind; for $|s|>1$ they go beyond the memoir. Start with $1/z$ and put path 2 on the other side: the integrals now differ by $2\pi i$. The right-hand picture shows the integral for every position. It is flat, and jumps only at the pole. Then try the other functions. $1/z^2$ has a pole and no jump. $e^z$ has no pole at all. For $\bar z$ the integral depends on the path everywhere, though nothing is infinite, because $\bar z$ has no complex derivative.

**His definition, a sum:** each step of the path gives one arrow. Add them head to tail, and the chain ends near the integral. Choose $1/z$ and take more steps: twice as many steps halve the miss.

**Straight through the pole:** choose $1/z$ and shrink the gap. With a gap behind that is twice as long, the value stays at $-\ln2\approx-0.693$. Make the two gaps equal: now it is 0, the mean of $\pi i$ and $-\pi i$. Then choose $1/z^2$: the value has no limit; it grows without bound.`,
      scope: String.raw`**What was read.** Pages 1–22 of the memoir. The rest and its appendix were not read for this page. The letter $R$ is ours; Cauchy writes f. The page integrates by exact formulas. The sums and the gaps are computed as defined.

**What it proves.** Cauchy says “finite and continuous”, and uses $f'$ without saying that it exists and is continuous. $\bar z$ is finite and continuous, and it breaks the statement as worded. The review linked here finds a gap in the last step, and explains that the argument becomes correct on a convex region if $f'$ is continuous. The theorem compares two paths with the same ends. It is not stated for closed curves in the pages read.

**Signs and turns.** For paths from left to right, the path below the pole minus the path above it is $+2\pi i$ times the residue. A path that winds round a pole would add more multiples. The paths offered here cannot do that.

**Double poles.** The rule with $2\pi i$ times the residue still holds for them. The principal value does not: in the two examples here the value grows without bound.

**Who and when.** Cauchy names Laplace and Brisson, who had used such integrals, and Ostrogradsky, who had given a new proof of earlier formulas. What he claims as new is how general such an integral is, and how many values it can take. The word *residue* does not occur in the pages read; Boas dates it to 1826.

**The new tool misled its maker once.** Boas reports that the appendix gives $\tfrac{\pi}{2}e^{1/e}\approx2.269$ for
$$\int_0^\infty\! e^{\cos x}\sin(\sin x)\frac{x\,dx}{x^2+1}.$$
The right value is $\tfrac{\pi}{2}(e^{1/e}-1)\approx0.698$. A far part of the path does not vanish. Cauchy corrected it soon after.`,
      viz: cauchyViz,
    },
  ],
};
