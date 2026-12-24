// Differential Geometry, chapter 7, part c: 7.6, 7.7 and 7.11. Views in ch07c.viz.js, models in ch07c.model.shared.js.
import { bernsteinViz, classicViz, costaViz } from './ch07c.viz.js';

const KALAJ = 'https://arxiv.org/pdf/2111.14687', COLDING = 'https://arxiv.org/pdf/math/0511469', KARCHER = 'http://virtualmathmuseum.org/docs/MinimalSurfaces.pdf';

export default {
  collection: 'dg', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Definition', name: 'Enneper’s and Scherk’s surfaces',
      deps: ['dg-7.3'], see: ['arch-6.4', 'dg-5.5', 'dg-7.7', 'dg-7.10', 'dg-7.11'], tags: ['minimal surfaces', 'stability', 'embedding'],
      credit: 'H. F. Scherk, prize memoir of 1830, printed 1835; A. Enneper, 1864',
      refs: ['do Carmo §3-5 (syllabus guide; not read for this page)', 'Pressley Ch. 12 (syllabus guide; not read for this page)', 'Scherk 1835, Crelle 13, pp. 185–193', 'Karcher, About Minimal Surfaces', 'Beeson, arXiv:1506.03064v1, pp. 4–5 (withdrawn; only its account of earlier work is used)', 'Ordulu 2004, MIT student paper, §4.1', 'Hoffman & Karcher, arXiv:math/9508213, Theorem 7.1', 'Enneper 1864, Ruchert 1981, Beeson & Tromba 1984 and Nitsche’s work on Enneper’s wire (not read; known from Beeson)', 'Schwarz; Barbosa & do Carmo 1976 (not read; known from Hoffman & Karcher)'],
      links: { 'Scherk’s paper': 'https://gdz.sub.uni-goettingen.de/download/pdf/PPN243919689_0013/LOG_0015.pdf', 'the chessboard': KARCHER, 'Enneper’s wire (withdrawn preprint)': 'https://arxiv.org/pdf/1506.03064v1', 'stability and normals': 'https://arxiv.org/pdf/math/9508213', 'Enneper’s formula': 'https://ocw.mit.edu/courses/18-994-seminar-in-geometry-fall-2004/ff188c301b2f4c42f670de1e25e7486c_18994.pdf' },
      statement: String.raw`**Enneper’s surface** is the image of the $(u,v)$-plane under
$$\begin{aligned}x&=u-\tfrac13u^3+uv^2,\\y&=-v+\tfrac13v^3-vu^2,\\z&=u^2-v^2.\end{aligned}$$
With $r^2=u^2+v^2$ its Gaussian curvature is $K=-4/(1+r^2)^4$.

**Scherk’s surface** is the graph
$$z=\log\frac{\cos y}{\cos x}$$
over the open squares of side $\pi$ where $\cos x\cos y>0$: the squares of one colour on a chessboard. The pieces join along vertical lines over the corners.

Both have mean curvature $H=0$ everywhere, so both are minimal. Take Enneper’s piece over the disc $r\le R$. It has **two different limits**: it is free of crossings if and only if $R<\sqrt3$, and it has least area among nearby films on its wire only up to $R=1$.`,
      idea: String.raw`**Why $\sqrt3$.** Along the circle of radius $r$ in the parameter plane
$$x^2+y^2+\tfrac43z^2=r^2\bigl(1+\tfrac13r^2\bigr)^2 .$$
The right side grows with $r$, so points of different circles never meet. On one circle, equal heights $z$ leave mirror pairs, such as $(u,v)$ and $(u,-v)$, and opposite points. The mirror pair meets when $y=0$, that is
$$v^2=3+3u^2 .$$
This curve first reaches the disc at $(0,\pm\sqrt3)$. The other mirror pair, $(u,v)$ and $(-u,v)$, gives $u^2=3+3v^2$. Opposite points $(u,v)$ and $(-u,-v)$ have opposite $x$ and opposite $y$, so they meet only if $x=y=0$. With $u$ and $v$ both non-zero this asks for $u^2=3+3v^2$ and $v^2=3+3u^2$ at once, which is impossible. At $R=\sqrt3$ the piece already touches itself.

**Why 1.** Push each point by $t\varphi N$ along the unit normal $N$, with $\varphi=0$ on the wire. The area changes by $\tfrac12t^2Q(\varphi)$, up to higher powers, where
$$Q(\varphi)=\iint|\nabla\varphi|^2-\frac{8\,\varphi^2}{(1+r^2)^2}\,du\,dv .$$
The function $\psi=\dfrac{1-r^2}{1+r^2}$ solves $\Delta\psi+\dfrac{8\psi}{(1+r^2)^2}=0$ and is positive for $r<1$. Putting $\varphi=\psi\eta$ gives $Q=\iint\psi^2|\nabla\eta|^2$, which is positive for $R<1$. For $R>1$ the stretched function $\psi(r/R)$ gives $Q<0$. 

**Normals and stability.** The normals of the piece cover a cap of the unit sphere once; at $R=1$ it is exactly a half sphere. In general, a minimal piece is *stable*, that is $Q(\varphi)\ge0$ for every push that keeps the edge, if its normals stay within a half sphere (Schwarz), or if they cover an area below $2\pi$ (Barbosa and do Carmo, 1976). These are sufficient conditions. An area above $2\pi$ does **not** by itself make a piece unstable: it does here, because the cap contains a whole half sphere and more.

**Scherk.** With $p=\tan x$ and $q=-\tan y$ for the slopes, $z_{xy}=0$ and the two terms of the equation $(1+q^2)z_{xx}+(1+p^2)z_{yy}=0$ cancel. Scherk found the surface by looking for solutions with $z_{xy}=0$.`,
      caption: String.raw`**Grow Enneper’s disc:** pull $R$ down from 1.9. The red arcs shrink and vanish just below 1.74, at $\sqrt3$. The piece is then free of crossings, but the readout still warns until $R=1$. The two colours are the two sides of the surface. Turn it by dragging or with the sliders. **Push the film:** the wire stays, the film moves along its normals. At $R=0.8$ the area curve is a valley, at $R=1.3$ a hill. In between, at $R=1.05$, a small push saves area and a large one costs it. Compare the purple normals with a half sphere. **Scherk’s chessboard:** the surface stands over the gold squares, which are drawn behind it. Set the tilt to 87 and look straight down: the middle square shows one side of the surface, the other four show the other. So whoever walks on the surface across a vertical line finds that up has become down. Switch *several squares* off to see one piece alone. Now stretch the heights with $c$: the picture looks alike, but purple and teal show $H\ne0$ (measured with the normal that points up). Only $c=1$ is minimal.`,
      scope: String.raw`**Embedded is not the same as stable.** For $1<R<\sqrt3$ the piece has no crossing, yet a real wire of this shape would hold another film. On earlier work, as Beeson reports it: for $R\le1$ Enneper’s piece is the only film of disc type on its wire (Ruchert 1981). For $R$ only slightly above 1 there are exactly three (Beeson and Tromba, together with Ruchert’s theorem). For $R\ge1.682$ there are at least three (Nitsche). For the rest of the range up to $\sqrt3$ the number is not settled here: the preprint that claimed exactly three throughout has been withdrawn. Lesson 7.10 lets the film run to the two others. A valley for one kind of push proves nothing about other pushes; the argument with $\psi$ does.

**Scherk’s surface has no edge at the sides of the squares.** It runs to $+\infty$ at $x=\pm\pi/2$ and to $-\infty$ at $y=\pm\pi/2$. The picture is cut at the height you choose. The vertical lines belong to the surface but not to any graph. Scaled copies $\frac1a\log\frac{\cos ay}{\cos ax}$ are minimal too; changing the height alone is not a scaling. That the graph has least area among graphs with its boundary values is shown in arch-6.4.

**Dates.** Scherk’s paper was presented in Copenhagen in 1833 and printed in a volume dated 1835. It says that the surface was already in the memoir he sent in for the Jablonowski prize in November 1830.

**The view.** Hidden parts and crossings come from comparing depths at each picture point. The size of the picture is fitted to $R$ and to the tilt; the thin lines on Enneper’s surface are 0.25 apart in $u$ and $v$.`,
      viz: classicViz,
    },
    {
      num: '7.7', kind: 'Definition', name: 'Costa’s minimal surface',
      deps: ['dg-7.6'], see: ['dg-7.11', 'dg-5.5'], tags: ['minimal surfaces', 'elliptic functions', 'torus', 'embedding'],
      credit: 'C. Costa, 1982 (the surface; journal 1984); D. Hoffman & W. H. Meeks, 1985 (no crossings)',
      refs: ['Pressley Ch. 12 (syllabus guide; not read for this page)', 'Hoffman & Karcher, arXiv:math/9508213, Theorems 3.2 and 7.5, Remark 3.1', 'MathWorld, Costa Surface (A. Gray’s formulas)', 'Karcher, About the Costa Minimal Surface', 'Costa 1984, Hoffman & Meeks 1985 and Nayatani 1990, 1992 (not read; known from these)'],
      links: { 'Hoffman and Karcher': 'https://arxiv.org/pdf/math/9508213', 'explicit formulas': 'https://mathworld.wolfram.com/CostaSurface.html', 'closing the gap': 'http://virtualmathmuseum.org/docs/Costa.pdf' },
      statement: String.raw`Let $\wp$ be the Weierstrass function with periods 1 and $i$, so that
$$\begin{aligned}\wp'^2&=4\wp^3-g_2\wp,\\g_2&=\frac{\Gamma(\frac14)^8}{16\pi^2}\approx189.07 .\end{aligned}$$
Put $f=\tfrac12\wp$ and $g=\sqrt{2\pi g_2}\,/\wp'$. **Costa’s surface** is
$$\begin{aligned}x&=\operatorname{Re}\int f(1-g^2)\,dw,\\y&=\operatorname{Re}\int i f(1+g^2)\,dw,\\z&=\operatorname{Re}\int 2fg\,dw .\end{aligned}$$
Here $w=u+iv$ runs over a square whose opposite edges are glued, a torus, without the three points $0$, $\frac12$ and $\frac i2$. There the surface runs off to infinity in three **ends**: a flat one between two that look like half catenoids, one going up and one going down. The surface is minimal, complete, has no crossings, and total curvature $-12\pi$.`,
      idea: String.raw`**Minimal for free.** Any such integral gives $H=0$, and $g$ describes the unit normal. The hard part is to **close up**: going once around the torus must bring $X=(x,y,z)$ back to the same point. Multiply $g$ by a factor $s$. The three parts of $X$ then scale like $1$, $s^2$ and $s$, and one turn shifts the surface by
$$\tfrac{\pi}{2}\,(s^2-1),$$
in $x$ for one loop and in $y$ for the other. Only $s=1$ closes both, thanks to the symmetry of the square. Karcher closes the gap in this way: it is negative for small $s$, positive for large $s$, so it must vanish in between.

**Slices.** The height is
$$z=\frac{\sqrt{2\pi}}4\,\log\left|\frac{\wp-e_1}{\wp+e_1}\right|,$$
with $e_1=\wp(\tfrac12)\approx6.875$. So height $h$ means that $q=(\wp-e_1)/(\wp+e_1)$ lies on a circle around 0. The function $q$ takes each value twice; its branch values are $0,\infty,1,-1$. Inside a circle of radius below 1 lies one branch value only, 0; so what lies over the circle is **one** closed curve that runs around it twice. For a radius above 1 the same holds with $\infty$ outside. The unit circle passes through $1$ and $-1$: there the slice becomes two crossing lines.

**Ends.** At $w=\frac i2$ and $w=\frac12$ the height grows like $\pm\frac{\sqrt{2\pi}}2\log\rho$ with the distance $\rho$ from the axis, as on a catenoid. At $w=0$ it tends to 0. The normal takes each direction three times, which gives $3\cdot(-4\pi)$.`,
      caption: String.raw`**The surface:** each quarter of the $(u,v)$-square makes the part of the same colour. The holes are what the cut removes. Move the cut outward: the holes shrink but never close, the upper rim climbs slowly, the lower one sinks just as slowly, the middle one flattens, and the curvature comes close to $-12\pi$. Switch on the two loops: both are closed curves on the surface. **Slice it:** move the plane. Every height gives one closed curve, except 0, where two straight lines cross. Close to 0 the curve reaches far out. Put back what is above and find the curve on the whole surface. **Close the gaps:** here the cut stays at distance 4. At first $s=1.25$ and the coloured edges do not meet. Bring $s$ to 1: they join and turn green. Below 1 they pass each other.`,
      scope: String.raw`**The picture is a cut-off.** Only the part within the distance $\rho$ of the axis is drawn, with $\rho=4$ in the last mode. The true surface has no rims; it is a torus with three points missing, not a closed torus.

**Who proved what.** Costa found the surface in 1982 and proved that it is complete and that each end is embedded. That the *whole* surface does not cross itself was proved by Hoffman and Meeks in 1985. A picture without crossings proves nothing. Before that, the complete embedded minimal surfaces known, of finite topology, were the plane, the catenoid and the helicoid.

**Not a soap film.** Small pieces have least area for their edges. The whole surface does not: it has Morse index 5, so there are five independent ways to push it that save area to second order (a theorem of S. Nayatani, reported by Hoffman and Karcher as Theorem 7.5).

**How it is computed.** From fast series for $\zeta$, $\wp$ and $\wp'$, 13 terms each. They work only near the real axis, so every argument is first moved into the square $|\operatorname{Re}w|,|\operatorname{Im}w|\le\frac12$. The tests check $H=0$ by differences and both loops by adding up $f$ and $g$. The purple point in the last mode is that sum; the black curve is the exact formula. Lengths follow the integral above, without the factor $\frac12$ that some books use; with it the surface is half as large.

In the last mode every $s$ gives a minimal piece over the cut square, but for $s\ne1$ not a surface on the torus.`,
      viz: costaViz,
    },
    {
      num: '7.11', kind: 'Theorem', name: 'Bernstein’s theorem',
      deps: ['dg-7.3'], see: ['dg-7.6', 'dg-7.7', 'arch-6.4', 'pde-5.10', 'rca-10.23'], tags: ['minimal graphs', 'curvature estimate', 'cones'],
      credit: 'S. Bernstein, 1915–17; E. Hopf, 1950 (a gap closed); E. Heinz, 1952 (the bound); W. Fleming, E. De Giorgi, F. Almgren & J. Simons (higher dimensions); E. Bombieri, E. De Giorgi & E. Giusti, 1969 (counterexample)',
      refs: ['do Carmo §3-5 (syllabus guide; not read for this page)', 'Mooney, arXiv:2407.11903, pp. 18–29', 'Colding & Minicozzi, arXiv:math/0511469, §4', 'Kalaj & Melentijević, arXiv:2111.14687v4, pp. 1–3', 'Kalaj & Zhu, arXiv:2605.10140v2, pp. 1–2', 'Notes in Pure Mathematics, arXiv:2105.14863, printed p. 383', 'Bernstein, Comm. Soc. Math. Kharkov 15 (1915–17) 38; Heinz 1952; Hopf 1950; Finn & Osserman 1964; Nitsche on symmetric surfaces; Bombieri, De Giorgi & Giusti 1969 (not read; known from the works above)'],
      links: { 'Bernstein theorems, a survey': 'https://arxiv.org/pdf/2407.11903', 'minimal submanifolds, a survey': COLDING, 'the sharp constant': KALAJ, 'a stronger claim (2026)': 'https://arxiv.org/pdf/2605.10140', 'the gap in the first proof': 'https://arxiv.org/pdf/2105.14863' },
      statement: String.raw`**Theorem.** Let $u:\R^2\to\R$ be twice continuously differentiable, on the **whole** plane, and let its graph be minimal:
$$\begin{aligned}(1+u_y^2)\,u_{xx}&-2u_xu_yu_{xy}\\&+(1+u_x^2)\,u_{yy}=0 .\end{aligned}$$
Then $u(x,y)=ax+by+c$: the graph is a plane.

**With a number.** If $u$ solves the equation on a disc of radius $R$, then at the point above the centre
$$|K|<\frac{\pi^2}{2R^2},$$
and no smaller constant will do. Finn and Osserman proved this for a horizontal tangent plane there, Kalaj and Melentijević in general. So when the disc grows, the curvature in the middle is forced to **fall**.

**Higher dimensions.** Minimal graphs over all of $\R^n$ are flat for $n\le7$. For every $n\ge8$ there are some that are not.`,
      idea: String.raw`**From the bound to the theorem.** Over the whole plane every point is the centre of discs of every radius. So $K=0$ everywhere. With $H=0$ both principal curvatures vanish, and the graph is a plane.

**A direct proof.** Two facts about an entire minimal graph $\Sigma$:
- *Least area.* Carry the upward normal $\nu$ straight up and down. It has divergence 0, so by the divergence theorem no surface with the same edge has less area. Compared with half of a sphere, $\Sigma$ has area at most $2\pi\rho^2$ inside a ball of radius $\rho$.
- *Stability.* Hence for every $\varphi$ that vanishes far out
$$\int_\Sigma(k_1^2+k_2^2)\,\varphi^2\le\int_\Sigma|\nabla\varphi|^2 .$$

Take $\varphi=1$ inside the ball of radius $\rho$, let it fall like $2-\log|X|/\log\rho$, and be 0 beyond $\rho^2$. Each shell from $e^j$ to $e^{j+1}$ adds at most $2\pi e^2/(\log\rho)^2$ on the right, and there are about $\log\rho$ of them. So the right side tends to 0 as $\rho\to\infty$, and $k_1=k_2=0$.

**Why 8.** In $\R^n$ areas grow like $\rho^n$ and this last step fails for $n>2$. Fleming and De Giorgi showed instead that a graph over $\R^n$ that is not flat leads to a *cone* of least area in $\R^n$ that is not flat. Simons proved that there is none for $n\le7$. Near the cone $|x|=|y|$ in $\R^k\times\R^k$, minimal surfaces deviate from it like $r^m$ with
$$m^2+(2k-3)m+2k-2=0 .$$
For $k=2,3$ the roots are complex: the surfaces swing across the cone. For $k\ge4$ they are real, and the surfaces stay on one side.`,
      caption: String.raw`**Grow the disc:** the squares drawn on the graph have side 1. Move $R$ from 1 to 20: the shape keeps its form, but the middle, seen at a fixed scale, goes flat. Then ask for more: a steeper rim raises the curvature at the centre, but never to the red line. The dashed line shows how far a disc could grow with *this* curvature. **Borrow Scherk’s surface:** bring $R$ back to 1 and leave the curvature at 0.4. That fixes the square on which the graph lives, and it holds the whole disc. Raise $R$: the square stops covering the disc at the green line, and at the red line no other graph helps. **Eight dimensions:** no picture of $\R^{2k}$, but a profile of it. A point of the panel stands for all pairs $(x,y)$ with the lengths $|x|$ and $|y|$, a curve for a surface of dimension $2k-1$. The distance from the cone is multiplied by a power of $r$, because it dies away like that. At $k=2$ and $k=3$ it crosses the cone and beats it in area. At $k=4$ it no longer reaches it, and copies of it fill the space between.`,
      scope: String.raw`**“Graph over the whole plane” carries the result.** Catenoid, helicoid and Enneper’s surface are complete, minimal and not flat; they are not such graphs. Over a disc there are many curved minimal graphs.

**The constant.** Heinz proved the bound with some constant. Finn and Osserman (1964) found the sharp $\pi^2/2$ when the tangent plane above the centre is horizontal, as in both pictures here; Nitsche did so for symmetric surfaces. Kalaj and Melentijević prove it in general; arXiv lists their paper as accepted by the Duke Mathematical Journal. A 2026 preprint by Kalaj and Zhu claims more: that $(1+|\nabla u|^2)|K|$ obeys the same bound. We checked neither proof.

**Pictures do not prove the theorem.** The first mode shows one family: graphs with the same slope angle all along the rim, solved numerically. At 80° it reaches 64% of the bound; our calculation gives about 80% at 85°. In the limit of a vertical rim it becomes Scherk’s surface over the square *inscribed* in the disc, which has exactly $|K|=\pi^2/(2R^2)$ but no longer covers the disc. A graph can also have $K=0$ at the centre and be curved elsewhere.

**History.** Bernstein’s volume covers 1915–17, so the year is quoted differently. A secondary source says that Hopf closed a gap of a topological kind in the first proof; we have not read either paper.

**Dimensions.** The counterexample lives over $\R^8$, in the space $\R^9$; “up to 8” is right only for the surrounding space. Bombieri, De Giorgi and Giusti proved two things in 1969: the cones $|x|=|y|$ have least area for all $k\ge4$, and over $\R^8$ there is an entire minimal graph that is not flat. The last mode shows profiles beside the cone, not that graph. That the curves fill both sides without crossing is proved for $k=4$ in Mooney’s survey and is computed here. The crossing for $k\le3$ rules out these cones only. That *no* cone works up to $\R^7$ is Simons’s theorem.`,
      viz: bernsteinViz,
    },
  ],
};
