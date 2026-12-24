// Differential Geometry, chapter 7, part d: 7.12-7.14. Views in ch07d.viz.js, models in ch07d.model.shared.js.
import { constantCurvatureViz, delaunayViz, pseudosphereViz } from './ch07d.viz.js';

const KARCHER = 'http://virtualmathmuseum.org/docs/ConstKSurfofRev.pdf', MINDING = 'https://mathshistory.st-andrews.ac.uk/Biographies/Minding/', SURVEY = 'https://arxiv.org/pdf/1409.1140';

export default {
  collection: 'dg', chapter: 7,
  items: [
    {
      num: '7.12', kind: 'Definition', name: 'Constant mean curvature: Delaunay surfaces',
      deps: ['dg-6.7', 'dg-6.14'], see: ['dg-7.13', 'dg-7.14', 'fluid-2.7'], tags: ['mean curvature', 'roulettes', 'soap films'], credit: 'Delaunay, 1841',
      refs: ['Pressley Ch. 8 (syllabus guide; not read for this page)', 'Delaunay 1841, J. Math. Pures Appl. 6, 309–315', 'Bendito, Bowick & Medina 2013, Delaunay Surfaces, arXiv:1305.5681', 'Plateau 1873, Statics of Liquids, §§ 53, 61, 89, 409 (English translation by K. Brakke)', 'Lindelöf 1863 (not read; reported by Plateau, § 89)'],
      links: { Delaunay: 'http://www.numdam.org/item/JMPA_1841_1_6__309_0.pdf', 'modern formulas': 'https://arxiv.org/pdf/1305.5681', Plateau: 'https://kenbrakke.com/PlateauBook/Plateau-Eng.pdf' },
      statement: String.raw`A surface has **constant mean curvature** if $H=\tfrac12(k_1+k_2)$ is the same at every point. Among surfaces of revolution these are the **Delaunay surfaces**.
**Delaunay’s theorem.** Roll a conic without slipping along a straight line and spin the path of its **focus** about that line. If the major axis of the ellipse, or the transverse axis of the hyperbola, has length $2a$, then
$$H=\frac1{2a}.$$
Conversely, a connected surface of revolution with constant $H\neq0$ is a piece of one of these:
- **unduloid**, from an ellipse, with the **cylinder** of radius $a$ for a circle;
- **nodoid**, from a hyperbola;
- **sphere** of radius $2a$, the limit between them.
A parabola gives the case $H=0$, the catenoid.`,
      idea: String.raw`Let $r$ be the height of the focus above the axis and $\varphi$ the slope angle of its path. The curvature round the axis is $\cos\varphi/r$, the one along the profile $-\varphi'$ (the dash is the derivative along the path).
**One circle holds the proof.** The foot of the perpendicular from a focus to any tangent of the conic lies on the circle of radius $a$ about the centre. The axis is always a tangent, so the pen always stands straight above a point of this circle. The vertical line through the pen cuts the circle in a chord of signed length $2a\cos\varphi$. So the power of the focus with respect to the circle, which never changes, is
$$r\,(r-2a\cos\varphi)=a^2(e^2-1),$$
where $e$ is the eccentricity. Take the derivative along the path, with $r'=\sin\varphi$, and divide by $2r\sin\varphi$:
$$\frac{\cos\varphi}{r}-\varphi'=\frac1a.$$
That is $2H=1/a$. Read backwards, constant $H$ forces the same law, and the constant on its right side fixes $e$. In a film the law says that tension and pressure along the axis stay in balance.`,
      caption: String.raw`**Roll a conic:** press “roll on”. The dots on the ellipse land on the dots of the axis: no slipping. In the chart the two curvatures change, and their mean $H$ stays level. Then put the pen at the centre: the surface still looks smooth and wavy, but $H$ is no longer constant. Back at the focus, move $e$ from 0 (cylinder) through 1 (touching spheres) to 2 (nodoid). Switch on the circle of the proof. **Split the curvature:** move the place from neck to widest circle. Each of the two curvatures changes, their sum does not, so every point sits on one line. For a nodoid look into the cut: the surface passes through itself. **Blow a film:** start with “no pressure” and raise the middle radius: unduloids, cylinder, sphere, then nodoids. The pressure first rises, then falls. Every film shown is in balance; whether it would last is not tested. Now go below the first catenoid: the air inside must press less than outside, until a second, thinner catenoid.`,
      scope: String.raw`**Signs.** $S=-dN$ as in chapter 6, here with the normal that points to the axis on the widest circle, so a sphere of radius $R$ has $H=+1/R$. The other normal gives $-1/(2a)$. Delaunay writes that the *sum* of the curvatures is $1/a$, which is the same law. In mode one the curves are measured from neighbouring points of the path; for a pen off the focus the range of $H$ in the text is computed from the geometry of rolling.
**Shape.** Unduloids do not meet themselves. A complete nodoid does, and its profile runs backwards near the axis. The chain of spheres is only a limit: at the touching points it is not a smooth surface. While the hyperbola rolls, its touching point runs to infinity and comes back on the other branch.
**Films.** $H$ is proportional to the pressure difference (fluid-2.7). The film is ideal, without weight, and symmetric about the middle. A free soap bubble is a sphere; other pieces need rings or plates. **This page does not test stability**: many of these films, above all the thin necks, may not survive. Plateau, using oil masses in a liquid of equal density and an argument about them, put the limit for a bulge between two discs at the middles of the two neighbouring necks. The rings stay closer than 1.33 radii, because farther apart there is no catenoid between them.
**Extra laws.** One full turn draws a path of length $2\pi a$, whatever the conic. Lindelöf (1863), as Plateau reports, found the area of one turn of an unduloid: that of a cylinder of radius $a$ whose height is the perimeter of an ellipse with the widest and the narrowest diameters as axes.`,
      viz: delaunayViz,
    },
    {
      num: '7.13', kind: 'Definition', name: 'The pseudosphere',
      deps: ['dg-6.14', 'dg-1.13'], see: ['dg-7.12', 'dg-7.14'], tags: ['Gaussian curvature', 'tractrix', 'hyperbolic geometry'], credit: 'Gauss, 1820s (a note, as reported); Minding, 1838–1839; Beltrami, 1868 (link to hyperbolic geometry)',
      refs: ['Pressley Ch. 8 (syllabus guide; not read for this page)', 'Beltrami 1868, Saggio di interpetrazione della geometria non-euclidea, Opere 1, 394–395', 'Hilbert 1901, Über Flächen von konstanter Gaußscher Krümmung (reprint of 1913; opening and conclusion read)', 'Karcher, Surfaces of Revolution with Constant Gauss Curvature (3D-XplorMath)', 'MacTutor, Ernst Ferdinand Adolf Minding', 'A Survey of the Development of Geometry up to 1870, arXiv:1409.1140, p. 35 (secondary; contains errors)'],
      links: { Beltrami: 'https://archive.org/download/operematematiche01beltuoft/operematematiche01beltuoft_djvu.txt', Hilbert: 'https://archive.org/download/grundlagendergeo00hilbuoft/grundlagendergeo00hilbuoft_djvu.txt', formulas: KARCHER, Minding: MINDING, 'Gauss’s note (secondary)': SURVEY },
      statement: String.raw`Spin the **tractrix** (dg-1.13) with leash length $R$ about its asymptote. The surface is the **pseudosphere**; with $v>0$ and angle $u$,
$$X=R\begin{pmatrix}\operatorname{sech}v\cos u\\ \operatorname{sech}v\sin u\\ v-\tanh v\end{pmatrix}.$$
Its Gaussian curvature is the same everywhere,
$$K=-\frac1{R^2},$$
but its mean curvature is not. The horn never ends, yet its area is $2\pi R^2$ and it encloses the volume $\pi R^3/3$: with a second horn, the area of the sphere of radius $R$ and half its volume. At $v=0$ it stops at a **rim** of radius $R$. A meridian reaches the rim after a finite length, and there the surface ceases to be regular.`,
      idea: String.raw`Let $s$ be the length along the curve, measured from the rim. The tangent down to the axis always has length $R$, so a step $ds$ loses the share $r/R$ of its length in radius: $r'=-r/R$, and
$$r=R\,e^{-s/R}.$$
For a surface of revolution (dg-6.14) the product of the two curvatures is $K=-r''/r$, here $-1/R^2$. Towards the tip the circles get tighter, and the profile gets straighter at exactly the same rate.
**Why it ends.** At the rim $r'=-1$: the whole step goes into radius and nothing is left for the way along the axis. One step further, the radius would have to grow by more than the length walked. The curvature gives no warning; it is still $-1/R^2$.
**Why the area is finite.** The part beyond a circle has the area $2\pi R^2e^{-s/R}$, which is the length of that circle times $R$.
**What the skin is.** With $R=1$, take the half-plane $y>0$ with lengths $\sqrt{dx^2+dy^2}/y$. The part $y\ge1$, wound round once for every $2\pi$ of $x$, fits on the horn: the point $(x,y)$ goes to angle $x$ and radius $1/y$.`,
      caption: String.raw`**Spin the tractrix:** move along the curve. The purple and the teal curvature trade places, their product stays level. Spin another curve: the tangent no longer keeps its length and $K$ drifts. Back on the tractrix, colour by $H$: it changes sign where the radius is about 0.71 $R$. **Walk to the rim:** go from the tip to $s=0$ and watch how much of each step is left for the axis. Go past 0: the skin is still possible on paper, but not as a surface of revolution in space. Add the second horn. **Unwrap the skin:** the red half circle is a straightest line: it never turns within the skin, but it need not be the shortest way. Add turns: on the horn it climbs, winds and comes back to the same point Q. Each number of turns gives another straightest line between the same two points, always shorter than the same way along the rim.`,
      scope: String.raw`**Not the hyperbolic plane.** The horn is a strip of it wound round, with a rim. In the hyperbolic plane two points are joined by exactly one straightest line; here by one for each number of turns. Beltrami (1868) said that the full skin winds round the surface infinitely often, and that points which come to lie on each other must be thought of as different.
**Can another surface do better?** Hilbert (1901) proved that no complete, singularity-free analytic surface in space has constant negative curvature; a footnote extends this to surfaces that can be differentiated often enough. The theorem is lesson 12.10. It says nothing against rougher surfaces.
**Two horns** glued along their rims have area $4\pi R^2$, but the seam is a sharp edge, not a smooth surface.
**Signs.** $H$ is taken with the normal towards the axis, as in 7.12. The horn is drawn to a finite length only. The two other curves are ours, chosen for comparison: they also have $K<0$, which shows that negative curvature alone is not enough.
**Who was first?** Minding described the surface in work dated 1838 or 1839 (his papers were not read here). Karcher could not establish whether that was the first description. A survey reports that Gauss had noted it in the 1820s as the “opposite” of the sphere. Beltrami did not discover it; he used “pseudospherical” for every surface of constant negative curvature.`,
      viz: pseudosphereViz,
    },
    {
      num: '7.14', kind: 'Proposition', name: 'Surfaces of revolution of constant curvature',
      deps: ['dg-6.14'], see: ['dg-7.12', 'dg-7.13'], tags: ['Gaussian curvature', 'surfaces of revolution', 'isometry'], credit: 'Minding, 1838–1839 (the three types with K < 0)',
      refs: ['do Carmo §3-3 (syllabus guide; not read for this page)', 'Pressley Ch. 8 (syllabus guide; not read for this page)', 'Karcher, Surfaces of Revolution with Constant Gauss Curvature (3D-XplorMath)', 'MacTutor, Ernst Ferdinand Adolf Minding (quoting V. Katz)', 'Minding 1839, J. reine angew. Math. 19 (not read; known from the two sources above)'],
      links: { formulas: KARCHER, Minding: MINDING, 'dates (secondary)': SURVEY },
      statement: String.raw`Describe the profile by its radius $r>0$ and height $h$, with arc length $s$, so $r'^2+h'^2=1$. The surface has constant Gaussian curvature $K$ exactly when
$$r''+K\,r=0,$$
$$h=\int\sqrt{1-r'^2}\,ds .$$
It exists only while $|r'|\le1$. The number $C=r'^2+K\,r^2$ stays the same along a profile and decides the type. With $a=\sqrt{|C|}$ and a suitable start of $s$:
- $K=1$, $r=a\sin s$, $a<1$: **spindle**, $0<s<\pi$, a cone point at each end;
- $K=1$, $r=\sin s$: **unit sphere**, $0\le s\le\pi$, smooth poles;
- $K=1$, $r=a\sin s$, $a>1$: **barrel**, stops where $|\cos s|=1/a$, at two rims of radius $\sqrt{a^2-1}$;
- $K=-1$, $C>0$, $r=a\sinh s$, $a<1$: **cap**, from a cone point at $s=0$ to a rim of radius $\sqrt{1-a^2}$, where $\cosh s=1/a$;
- $K=-1$, $C=0$, $r=e^{-s}$: **pseudosphere**, from a rim of radius 1 at $s=0$ on without end;
- $K=-1$, $C<0$, $r=a\cosh s$: **collar**, stops where $\sinh|s|=1/a$, at two rims of radius $\sqrt{1+a^2}$;
- $K=0$: pieces of cylinders, cones and planes.
Other values of $K\ne0$ only change the size, by the factor $1/\sqrt{|K|}$.`,
      idea: String.raw`From dg-6.14 with arc length, the two principal curvatures multiply to
$$K=-\frac{h'\,(r''h'-h''r')}{r}=-\frac{r''}{r},$$
because $r'r''+h'h''=0$. So the curvature condition is the equation of a spring ($K>0$), of straight motion ($K=0$) or of a runaway ($K<0$). Its “energy” $C$ is constant.
An equation of second order needs **two** starting values. The radius alone does not decide the type: with $K=1$ and $r=0.6$, slope 0 starts a spindle and slope 0.8 the unit sphere.
**Where it stops.** If $|r'|$ reaches 1, no length is left for the height: a rim. If $r$ reaches 0, the surface meets the axis in a cone that opens by $\arcsin|r'|$ to each side; this is smooth only if $|r'|=1$ there.
**Areas.** Since $r=-r''/K$, the area $2\pi\int r\,ds$ is $2\pi/|K|$ times the total change of slope. A barrel runs from slope $1$ to $-1$, a collar with two rims from $-1$ to $1$. That is always 2, so the area is always $4\pi/|K|$, as for a sphere.`,
      caption: String.raw`**Choose a start:** each start is a point, its radius and its slope. With $K=1$ and slope 0, raise the radius from 0.6 through 1: spindle, sphere, barrel. Then set the radius to 0.6 and the slope to 0.8: the sphere again. With $K=-1$ and radius 0.6 try the slopes 0, −0.6 and −0.9: two rims, one rim and an endless horn, a rim and a cone point. The profile stops where its path meets the orange band or the left edge. **Line them up:** move $C$ and compare the areas. Beyond the sphere they stay at $4\pi$. For $K=-1$ watch the jump at $C=0$: as $C$ rises to 0, the waist of the collar gets thinner and longer, and in the limit one horn is left of two. **Bend a peel:** a slice of the sphere closes into a spindle without stretching. Bend it the other way and the strips near the poles find no room.`,
      scope: String.raw`Of all the surfaces here with $K\ne0$, only the sphere is smooth and complete. The others have cone points or rims, so they are no counterexample to theorems about complete smooth surfaces. The rim is where the *shape in space* ends. The equation $r''+Kr=0$ goes on (dashed), and so do the lengths and angles on the skin.
**Names vary.** Here “spindle” always means $a<1$ and “barrel” $a>1$; other books use other words, and measure $s$ from another circle.
**What “constant $K$” gives.** Minding showed that surfaces with the same constant $K$ can be laid on each other piece by piece without stretching. The peel is one case, computed exactly: on $r=a\sin s$ a slice with the share $w$ of the sphere covers the angle $2\pi w/a$. $K$ stays 1 while $H$ changes. This is a statement about small pieces, not about whole surfaces.
**Drawing.** In mode one the values lie on a grid of 0.05, so the cases $C=0$ and $C=1$ are decided exactly. Endless surfaces are drawn to a finite length. $K=1$ and $K=-1$ share the unit of length; the 3D pictures are scaled to fill their panel.
**Credit.** Minding’s papers were not read here. MacTutor, quoting Katz, says that in an article of 1839 Minding found the three types for negative curvature; a survey dates that study to 1838.`,
      viz: constantCurvatureViz,
    },
  ],
};
