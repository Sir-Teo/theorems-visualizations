// Differential Geometry, chapter 7, part b: 7.5, 7.8, 7.9 and 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { catenoidViz, gaussViz, weierstrassViz, plateauViz } from './ch07b.viz.js';

const PLATEAU = 'https://kenbrakke.com/PlateauBook/Plateau-Eng.pdf', COLDING = 'https://arxiv.org/pdf/math/0511469', HOFFMAN = 'https://arxiv.org/pdf/math/9508213', KARCHER = 'http://virtualmathmuseum.org/docs/MinimalSurfaces.pdf';

export default {
  collection: 'dg', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Proposition', name: 'The catenoid and helicoid are minimal',
      deps: ['dg-7.3', 'dg-5.5'], see: ['mech-5.9', 'dg-6.14', 'arch-6.4'], tags: ['minimal surfaces', 'catenoid', 'helicoid', 'soap films'],
      credit: 'Euler, 1744 (catenoid); Meusnier (vanishing mean curvature, helicoid; as credited by Scherk, 1835); Goldschmidt, 1831 (the limit for two rings)',
      refs: ['do Carmo §3-5 (syllabus guide; not read for this page)', 'Plateau 1873, Statics of Liquids, §§62, 80–81, 111 (translation by K. Brakke)', 'Ito & Sato, In-situ observation of a soap film catenoid, arXiv:0711.3256', 'MathWorld, Minimal Surface of Revolution', 'Brakke, Catenoid Soap Films', 'Euler 1744; Meusnier; Goldschmidt 1831 (not read; known from later papers)'],
      links: { Plateau: PLATEAU, 'measured film': 'https://arxiv.org/pdf/0711.3256', 'two rings': 'https://mathworld.wolfram.com/MinimalSurfaceofRevolution.html', 'film shapes': 'https://kenbrakke.com/evolver/examples/cat/catenoids.html' },
      statement: String.raw`Let $H$ be half the sum of the principal curvatures. For every $a>0$ the **catenoid**
$$r=a\cosh\frac za,$$
a catenary turned about the $z$-axis, has $H=0$ at every point. For every $p\ne0$ the **helicoid**
$$(s\cos t,\;s\sin t,\;p\,t),$$
level lines climbing round an axis, has $H=0$ too. So both are minimal surfaces.
**Minimal does not mean least area.** Two equal rings of radius $R$, a distance $d$ apart on one axis, are joined by two catenoids if $d/R<1.3255$, by one at the limit, and by none beyond. Of the two, only the one with the wide neck resists all small pushes.`,
      idea: String.raw`**Catenoid.** Take the profile $r=\cosh(cz)$ and the outward normal. Round the axis the surface bends away from the normal; along the profile it bends towards it. By 6.14 the mean of the two is
$$H=\frac{c^2-1}{2\,r\,(1+r'^2)^{3/2}}.$$
It vanishes for $c=1$ and for no other $c>0$. Scaling the picture by $a$ keeps $H=0$.
**Helicoid.** Turn it by 180° about one of its lines. It falls onto itself, but at points of that line the normal now points the other way. Reversing the normal changes $H$ into $-H$. The surface is the same, so $H=-H$, and $H=0$. Every point lies on such a line.
**Why the wide neck is stable.** Let $u=d/(2a)$. Making the catenoid larger or smaller about its centre gives a push of size $1-x\tanh x$ along the normal, with $x=z/a$. It keeps $H=0$ to first order. If it is positive on the whole piece, no small push can lower the area. This holds exactly for $u<1.1997$, and there the two catenoids meet: $d/R=2u/\cosh u$ is largest.`,
      caption: String.raw`**Stretch a film:** pull the rings apart. At 1.0554 the discs draw level in area, yet the measured film goes on along the blue curve. Past 1.3255 there is no catenoid. Go back to 1.2 and choose the thin neck: also $H=0$, but no film rests there. **Balance two bends:** change the growth $c$. The orange arc and the purple arc are equally curved only at $c=1$. Set it there and move the point: they stay equal. **Turn a helicoid:** turn the copy to 180°. It lands on the surface with its normal reversed. Now give the lines a slope: the copy misses, and $H$ is no longer 0. Set the slope back to 0: a different climb does no harm.`,
      scope: String.raw`The stable catenoid is only a *local* minimum once $d/R>1.0554$; the thin one always has more area than two discs. A third film, two catenoid pieces joined to a flat disc in the middle, is not drawn. Pushes are small, smooth, and keep the rings fixed.
**All dots are our reading** of Fig. 7 of Ito and Sato, with an error of about ±0.005 in both numbers. Their paper has no table, no error bars and no open licence, so we use the numbers only. They say the pulling speed was slow but hard to measure. At the separations they show, the ten black necks differ from the stable catenoid by 0.005 to 0.018 R: eight are wider than the law, two narrower. That is about the reading error or more. One dot has a neck of 1.006 R, which no catenoid can have. The open circles are no films at rest. Ito and Sato read the upper one as the unstable catenoid, seen for an instant before the collapse; the lower one is the two discs after the break.
Plateau saw a soap film between rings of 7 cm collapse at about 46 mm; the law gives 46.4 mm. His oil figures enclose a fixed volume, so they follow another stability rule and are not mixed in here.
The catenoid and helicoid can be bent into each other without stretching (5.5), and every surface on the way has $H=0$. How a film collapses is shown in mech-5.9.`,
      viz: catenoidViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'The Gauss map of a minimal surface is conformal',
      deps: ['dg-7.3', 'dg-5.6'], see: ['dg-6.15', 'dg-6.14', 'dg-7.9'], tags: ['Gauss map', 'conformal maps', 'minimal surfaces'],
      credit: 'Stated here after the surveys of Hoffman & Karcher and Colding & Minicozzi',
      refs: ['do Carmo §3-5 (syllabus guide; not read for this page)', 'Pressley Ch. 12 (syllabus guide; not read for this page)', 'Hoffman & Karcher, Complete embedded minimal surfaces of finite total curvature, p. 8', 'Colding & Minicozzi, Minimal submanifolds, §1.1'],
      links: { 'Hoffman–Karcher': HOFFMAN, 'Colding–Minicozzi': COLDING },
      statement: String.raw`Let $N$ be the unit normal of a surface: the **Gauss map** to the unit sphere. If the surface is minimal, then for all tangent vectors $v,w$ at a point
$$\langle dN\,v,\;dN\,w\rangle=-K\,\langle v,w\rangle.$$
So where $K\neq0$, $N$ keeps every angle and multiplies all lengths by the same factor $\sqrt{-K}$. It **reverses the sense of turning** when surface and sphere are both seen from the tips of their normals, the sphere from outside.
**Converse.** Let the surface be connected with $K\neq0$ everywhere. If $N$ keeps all angles, the surface is minimal or part of a sphere.
Where $K=0$ on a minimal surface, $dN=0$, and angles need not be kept.`,
      idea: String.raw`By definition $S=-dN$. In the two principal directions $dN$ multiplies lengths by $|k_1|$ and $|k_2|$. A linear map keeps all angles exactly when these two factors are equal and not zero, that is when $k_1^2=k_2^2$.
There are two ways. If $k_1=-k_2$, then $H=0$: one direction keeps its sense and the other is flipped, so the turning is reversed. If $k_1=k_2$, the point is umbilic and the turning is kept.
For the converse, $K$ has one sign on a connected surface where it is never 0. If $K<0$, then $H=0$ everywhere. If $K>0$, every point is umbilic, and 6.15 gives a sphere.
Choosing the other normal moves the image to the opposite side of the sphere. It changes neither the factors nor the rule for the turning sense, because the tip of the normal changes sides as well.
At a flat point of a minimal surface that is not a plane, the normal behaves like a power $z^n$ with $n\ge2$: it multiplies angles by $n$.`,
      caption: String.raw`**Follow a grid:** make the grid narrow and move the point. On the three minimal surfaces the green image is a grid of squares; the arms swap their order round the corner. Widen the grid and the squares bend: the theorem is about tiny ones. Then stretch the height. Enneper’s surface and the catenoid lose the property. The helicoid keeps it, since a stretched helicoid is a helicoid. Set the stretch back to 1 and try the bowl and the sphere. **Test every point:** each small circle is drawn as its image. On the bowl, find the two green points where angles survive although $H\ne0$. Then choose Enneper: all circles, no red. Stretch it: the red and $H$ come back together. **Visit a flat point:** choose the order $n$ and open the rays.`,
      scope: String.raw`Surfaces are smooth and lie in ordinary space. The survey by Colding and Minicozzi writes “(anti) conformal”: whether the sense is reversed depends on how the sphere is oriented. After projecting the sphere onto the plane from its north pole, which reverses the sense once more, the Gauss map becomes a complex function, the $g$ of 7.9.
The bowl shows why the converse needs *every* point: at its two umbilics $N$ keeps angles, but only there.
All numbers are measured from the drawn formulas by small differences. “Change of an angle” means the largest change over all pairs of directions at the point, $2\arcsin\frac{|s_1-s_2|}{s_1+s_2}$ for the factors $s_1,s_2$. The colours of the angle map stop at 60°. An image of a circle is drawn larger where lengths grow more, but not in proportion. The surface for the flat point has $g=z^n$ and $h'=z^n$ in the notation of 7.9; $n=1$ is Enneper’s surface, whose centre is not flat.`,
      viz: gaussViz,
    },
    {
      num: '7.9', kind: 'Theorem', name: 'Weierstrass–Enneper representation',
      deps: ['dg-7.8', 'rca-10.2'], see: ['dg-5.5', 'rca-10.42'], tags: ['minimal surfaces', 'complex analysis', 'periods'],
      credit: 'Enneper, Weierstrass & Riemann, 1860s (local form); Osserman (global form)',
      refs: ['Pressley Ch. 12 (syllabus guide; not read for this page)', 'Hoffman & Karcher, Theorem 2.1 and eqs. 2.6–2.10', 'Karcher, About Minimal Surfaces, pp. 4–8', 'Colding & Minicozzi, §11', 'Weierstrass 1866; Enneper 1864 (not read; known from the surveys)'],
      links: { 'Hoffman–Karcher': HOFFMAN, Karcher: KARCHER, 'Colding–Minicozzi': COLDING },
      statement: String.raw`Let $g$ and $h'$ be meromorphic on a region $D$ of the plane, neither of them identically 0. Put
$$\begin{aligned}\varphi_1&=\tfrac12\bigl(\tfrac1g-g\bigr)h',\\ \varphi_2&=\tfrac i2\bigl(\tfrac1g+g\bigr)h',\\ \varphi_3&=h',\end{aligned}$$
and suppose these have no poles in $D$. Then
$$X(z)=\Re\int_{z_0}^{z}(\varphi_1,\varphi_2,\varphi_3)\,dz$$
has $H=0$ wherever it is a regular surface. It is regular exactly where the order of zero of $h'$ equals the order of zero or pole of $g$. It is well defined on $D$ if and only if every closed loop gives a **period** with real part 0.
Conversely, every minimal surface has this form near each point, unless it is a horizontal plane. Then $g$ is its Gauss map, projected onto the plane.`,
      idea: String.raw`Squaring shows, for any $g$ and $h'$,
$$\varphi_1^2+\varphi_2^2+\varphi_3^2=0.$$
Write $z=x+iy$. The real and imaginary parts of this say that $X_x$ and $X_y$ are perpendicular and equally long: the map from the plane is conformal. Each coordinate is the real part of a holomorphic function, so $X_{xx}+X_{yy}=0$. In conformal coordinates this sum is $2H$ times $|X_x|^2N$. Hence $H=0$. The argument also runs backwards.
Metric and curvature follow from the data:
$$ds=\tfrac12\Bigl(|g|+\tfrac1{|g|}\Bigr)|h'|\,|dz|.$$
Round a hole the integral may gain a constant. For $n$ turns it is $n$ times $2\pi i$ times the residue. $H$ cannot see this: it is a local quantity. Multiplying $h'$ by $e^{i\theta}$ keeps $g$ and the metric, but it turns the periods and can open the surface.`,
      caption: String.raw`**Build a surface:** choose data and move the point $z$. $H$ is measured on the finished surface, not taken from the theorem. Multiply the third entry by something else: the squares no longer cancel, and $H$ leaves 0 at most points. Of the five surfaces offered only the helicoid keeps $H=0$ everywhere, because stretching its height gives another helicoid. Set the factor back to 1 and look at the branch point, where $h'$ has a zero too many. Then type your own data. **Close the loop:** take the catenoid and turn $\theta$. At 0° and 180° the loop closes; at 90° the surface is a helicoid and the shift is $2\pi$. On the trinoid, go round each of the three ends.`,
      scope: String.raw`The **trinoid** is the surface with three ends of Jorge and Meeks, with data as listed by Karcher. Typed data may be quotients of polynomials in $z$, with whole powers up to 12. The view refuses, with the reason, anything else: $\sin z$, broken powers, a missing bracket, division by 0, or an entry that is 0. Data that break the rule for regular points are accepted, and those points are marked. Zeros and poles are found numerically; those closer than 0.001 count as one. Enneper’s surface has $g=z$, $h'=z$, here at half the size used in 7.8.
**Books differ in signs and factors**, for example $f(1-g^2)$, $if(1+g^2)$, $2fg$. Each version is right as a whole. Changing one entry alone breaks the sum of squares.
An end is a point where the integral runs off to infinity; the surface is cut off there, and it continues beyond the piece drawn. If one period stays open, the formula still gives a minimal surface, but over an unrolled region that covers the plane many times, as for the helicoid. That is no fault: the helicoid is regular and complete. Closed periods and regularity do not prevent the surface from crossing itself.
$H$ is measured by small differences at two step lengths, and shown as 0 only when it is below the error of that method. Each picture is scaled to fit its frame.`,
      viz: weierstrassViz,
    },
    {
      num: '7.10', kind: 'Phenomenon', name: 'Soap films and Plateau’s problem',
      deps: ['dg-7.4'], see: ['dg-7.5', 'arch-6.4', 'mech-5.9'], tags: ['soap films', 'Plateau problem', 'minimal surfaces', 'numerical methods'],
      credit: 'Plateau, 1873 (experiments and rules); Radó, 1930, and Douglas, 1931 (discs); Taylor, 1976 (singularities)',
      refs: ['Pressley Ch. 12 (syllabus guide; not read for this page)', 'Plateau 1873, Statics of Liquids, §181 (translation by K. Brakke)', 'Gray & Micallef, The work of Jesse Douglas on minimal surfaces', 'Pinkall & Polthier 1993, Computing discrete minimal surfaces and their conjugates (preprint)', 'Colding & Minicozzi, Minimal submanifolds, Theorem 3.1 (Radó’s theorem, with a sketch of the proof)', 'Douglas 1931; Radó 1930; Taylor 1976 (not read; known from the papers above and arXiv:2003.01784)'],
      links: { Plateau: PLATEAU, 'Douglas and Radó': 'https://arxiv.org/pdf/0710.5478', 'mesh method': 'https://page.math.tu-berlin.de/~pinkall/forDownload/preprint049.pdf', singularities: 'https://arxiv.org/pdf/2003.01784', survey: COLDING },
      statement: String.raw`Dip a bent wire into soap solution. Surface tension pulls the film towards smaller area, and a thin film at rest, with equal pressure on both sides, has $H=0$.
**Plateau’s problem** asks for a surface of least area with a given edge. For discs the answer is yes: every closed curve without self-crossings and of finite length bounds a disc of least area (Radó and Douglas, about 1930).
The converse fails. $H=0$ makes the area **critical**, not least. One wire can carry several minimal discs, and some of them sit on a saddle: a small push sends the film away to less area.`,
      idea: String.raw`The view replaces the film by triangles. For a map of a triangle, area is never more than its stretching energy (Dirichlet energy), with equality only if the map keeps angles. The energy is quadratic, so its minimum with a fixed edge solves a linear system: at each free corner $p$ with neighbours $q_i$,
$$\sum_i(\cot\alpha_i+\cot\beta_i)(p-q_i)=0,$$
where $\alpha_i,\beta_i$ are the angles opposite the edge $pq_i$ in the present mesh.
Start with the map that leaves the mesh as it is: energy equals area. Lower the energy, wholly or part of the way. The new area is at most the new energy, so **the area never rises**. This is the method of Pinkall and Polthier.
Where the sum is 0, the area of the mesh has zero gradient. That may be a minimum or a saddle. A falling area cannot tell which, and a film exactly on a saddle feels no pull. A push decides.
**Why $r=1$ matters.** Enneper’s film has $H=0$ for every size $r$. Lift it as a whole: seen along its normal, this is a push of size $\frac{1-\rho^2}{1+\rho^2}$ at distance $\rho$ from the centre of the plane of $(u,v)$. It keeps $H=0$, is positive for $\rho<1$ and is 0 at $\rho=1$. As in 7.5, this marks the limit: for $r<1$ the film resists every small push, and beyond $r=1$ some small push lowers the area.`,
      caption: String.raw`**Let a film settle:** choose a wire and its bend, go back to step 0 and press *Let it settle*. The area falls at every step. Start with the bulge on the other side: the film heads for the same place. **Start on a saddle:** the wire is the edge of Enneper’s surface, cut at $r$. At $r=1.3$ a push of 0.05 has sent the film away to less area; the opposite push gives the mirror image. Set the push to 0: the film stays, however many steps you take. Push again, but go below $r=1$: the push dies away. Just above 1 it grows too slowly for these steps. **Refine the mesh:** compare the two dashed curves. How fine must the mesh be before you can trust the difference between them?`,
      scope: String.raw`The steps are steps of a computation, not seconds. *Let a film settle* goes 35% of the way at each step, to make the motion visible. The corners of the mesh keep sliding a little, so the last digits go on falling slowly. The method can fail if triangles become very thin. In *Refine the mesh* the areas are taken after 8 full steps; the picture shows the film after 3, whose corners lie within 0.004 of the later ones.
**A real film need not be a disc.** The disc of least area may even cross itself, which a film cannot do. Films meet three at a time along edges at 120°, and four such edges meet at 109.47°. Plateau observed these rules; Taylor proved that no other singularities occur inside a wide class of area-minimising films. A mesh with fixed triangles cannot show them.
Each wire in the first mode is a graph over the edge of a convex region: one point of wire above or below each point of the edge. Then there is only one minimal disc. This is Radó’s theorem; Colding and Minicozzi state it and sketch a proof (Theorem 3.1). For Enneper’s wire we found two further films, each the mirror image of the other. We do not claim that they are the least, or that there are no more.
**Credit.** Gray and Micallef give Radó and Douglas equal credit for discs of finite area, Radó for least area and for printing first, and Douglas for all curves, even those that bound no disc of finite area, and for other types of surface. They reject the common story that Douglas simply minimised Dirichlet’s integral.
For the four unit wires, 0.63963 is the limit of our own meshes, not a published value. The simple saddle has 0.64039.`,
      viz: plateauViz,
    },
  ],
};
