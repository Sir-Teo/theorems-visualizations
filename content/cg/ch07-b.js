// Computational Geometry, chapter 7, part b: 7.6–7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js, teapot numbers in ch07b.data.shared.js.
// Convention of the chapter: degree p, order p + 1, control points from P_0, each end knot repeated p + 1 times.
import { splineViz, jointViz, conicViz, patchViz, subdivisionViz } from './ch07b.viz.js';

const BASICS = 'https://ftp1.cs.wisc.edu/Approx/bsplbasic.pdf', TEAPOT = 'https://graphics.cs.utah.edu/teapot/', BLINN = 'https://graphics.cs.utah.edu/teapot/What%20Teapots%20Again.pdf', RETURN = 'https://graphics.cs.utah.edu/teapot/The_Return_of_the_Utah_Teapot.pdf', FAROUKI = 'https://faculty.engineering.ucdavis.edu/farouki/wp-content/uploads/sites/41/2013/02/Bernstein-polynomial-basis.pdf', CROW = 'https://graphics.cs.utah.edu/teapot/The%20Origins%20of%20the%20Teapot.pdf';

export default {
  collection: 'cg', chapter: 7,
  items: [
    {
      num: '7.6', kind: 'Algorithm', name: 'B-splines and de Boor’s algorithm',
      deps: ['cg-7.3'], see: ['num-5.6', 'num-5.7', 'num-5.2'], tags: ['b-spline', 'knots', 'local control'],
      credit: 'Recurrence: de Boor, 1972; L. Mansfield; Cox, 1972; earlier in papers of Popoviciu, 1934, and Chakalov, 1938',
      refs: ['de Boor, B(asic)-Spline Basics, pp. 1–2, 7 and 15', 'de Boor 1976, Splines as linear combinations of B-splines: a survey, pp. 3 and 5', 'de Boor & Pinkus, The B-spline recurrence relations of Chakalov and of Popoviciu, pp. 1–5', 'Shene, CS3621 notes, B-spline Curves: Important Properties', 'Floater 2025, Knot insertion and binary subdivision of splines, pp. 1–2', 'PBRT 4e §6.7 (syllabus guide; not a source for this topic)'],
      links: { 'de Boor, basics': BASICS, 'de Boor 1976': 'https://ftp1.cs.wisc.edu/Approx/survey76.pdf', 'de Boor and Pinkus': 'https://ftp1.cs.wisc.edu/Approx/chakpop.pdf', 'Shene, course notes': 'https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/B-spline/bspline-curve-prop.html', 'Floater 2025': 'https://www.mn.uio.no/math/english/people/aca/michaelf/papers/spline_sub.pdf' },
      statement: String.raw`Take a degree $p$, control points $P_0,\dots,P_n$ and **knots** $t_0\le t_1\le\dots\le t_{n+p+1}$, each end knot repeated $p+1$ times. A **B-spline curve** is one polynomial piece of degree $p$ on each non-empty span $[t_k,t_{k+1})$.
**De Boor’s algorithm** finds its point at $t$ in that span. Start with $d_i^0=P_i$ for $i=k-p,\dots,k$. For $j=1,\dots,p$ and $i=k-p+j,\dots,k$ put
$$d_i^{j}=(1-\alpha)\,d_{i-1}^{j-1}+\alpha\,d_i^{j-1},$$
$$\alpha=\frac{t-t_i}{t_{i+p+1-j}-t_i}.$$
Then $d_k^p$ is the point. Two facts follow.
**Local control:** $P_i$ acts only for $t_i\le t<t_{i+p+1}$, on at most $p+1$ spans.
**Smoothness:** at an inner knot of multiplicity $r\le p$ the curve is at least $C^{p-r}$.`,
      idea: String.raw`**The algorithm** is de Casteljau’s cascade (7.3) with a share $\alpha$ that changes from leg to leg. In the span only $p+1$ points enter, and every $\alpha$ lies between 0 and 1. So the point is an average of these points, and it stays in their convex hull. With no inner knots all $\alpha$ equal $t$, and the curve is a single Bézier curve.
**The shares.** Follow $P_i$ through the triangle: it arrives with a factor $N_{i,p}(t)$, a **basis function**. With $N_{i,0}=1$ on span $i$ and 0 elsewhere,
$$\begin{aligned}N_{i,q}={}&\frac{t-t_i}{t_{i+q}-t_i}\,N_{i,q-1}\\&+\frac{t_{i+q+1}-t}{t_{i+q+1}-t_{i+1}}\,N_{i+1,q-1}.\end{aligned}$$
A term over an empty interval is left out. Each step widens the support by one span, so $N_{i,p}$ lives on $p+1$ spans.
**Why repeated knots cost smoothness.** De Boor’s rule of thumb is: conditions of smoothness at a knot, plus its multiplicity, make the order $p+1$. A plain knot keeps the derivatives $0$ to $p-1$. Each further copy gives up the highest one still kept. This is not proved here.
**Knot insertion** runs the first step of the algorithm once and keeps the result: the same curve, with one more knot and one more point. Insert a knot until it stands $p$ times, and a control point lies on the curve.`,
      caption: String.raw`**Find a point:** move $t$. The triangle hangs on the $p+1$ points of the span; watch them change as $t$ passes a knot. Raise the degree: there are fewer spans, and at $p=9$ one Bézier curve is left that needs all ten points.
**Move one point:** choose a point and move it. Only the green part follows. For $p=3$ an inner point such as P₄ changes four of the seven spans, but P₀ and P₉ change one, P₁ and P₈ two. The dashed red line shows the Bézier curve on the same points: small shifts far away, but shifts everywhere.
**Repeat a knot:** the red mark is the middle knot. Raise its copies from 1 to 4 and look at the derivative that breaks: the third, the second, the first, at last the position. Then choose *keep the curve*. The knot is repeated by insertion, and nothing new breaks: only the old jump of the third derivative stays.`,
      scope: String.raw`**Order and degree.** Many texts, de Boor’s among them, count the order $k=p+1$. Their $B_{i,4}$ is our cubic $N_{i,3}$. De Boor calls only the basis functions B-splines, not the curve.
**Four spans** is the count for inner points of a cubic with plain knots. Near the ends and with repeated knots fewer spans change.
**Guaranteed, not exact.** $C^{p-r}$ is what every choice of points gives. Special points can do better, as the insertion shows. A curve can also *look* smooth at a triple knot, if three control points happen to lie in line.
**The last knot** needs a rule of its own, because the functions are continuous from the right: we give it to the last span.
**Names.** De Boor’s survey says that the recurrence was found by the author and by L. Mansfield, and by Cox, who proved it for distinct knots. De Boor and Pinkus later found it, with hindsight, in papers of Popoviciu (1934) and Chakalov (1938). Knot insertion in this form is Boehm’s (1980), known to us from Floater. We read none of these older papers.
In the last mode the knots are 0 to 8. Extra copies of knot 4 replace its neighbours if the points are kept, and are added if the curve is kept. The curves are ours.`,
      viz: splineViz,
    },
    {
      num: '7.7', kind: 'Method', name: 'Joining curves with C¹ and G¹ continuity',
      deps: ['cg-7.3', 'cg-7.1'], see: ['dg-1.4', 'dg-1.5', 'waves-4.5'], tags: ['geometric continuity', 'curvature comb', 'utah teapot'],
      credit: 'Barsky & DeRose, 1984 (the conditions in this form); teapot outline: Martin Newell, printed by Blinn, 1987',
      refs: ['Barsky & DeRose 1984, Geometric Continuity of Parametric Curves, UCB/CSD 84/205, pp. 9–15', 'Blinn 1987, What, Teapots Again?, IEEE CG&A, September, pp. 61–63', 'The Utah Teapot, official page, section Version 2026', 'Yuksel 2026, Continuity-Enhancing Degree Elevation and Splits, pp. 1–2', 'PBRT 4e §6.7 (syllabus guide; not a source for this topic)'],
      links: { 'Barsky and DeRose 1984': 'https://www2.eecs.berkeley.edu/Pubs/TechRpts/1984/CSD-84-205.pdf', 'Blinn 1987': BLINN, 'Utah Teapot': TEAPOT, 'Yuksel 2026': 'https://www.cemyuksel.com/research/papers/Continuity_Enhancing_Degree_Elevation_and_Splits-SIGGRAPH2026.pdf' },
      statement: String.raw`Let two regular curves meet at $J$: $q$ arrives, $r$ leaves. With all derivatives taken at $J$, the joint is
- $C^1$ if $r'=q'$, and $C^2$ if also $r''=q''$;
- $G^1$ if $r'=\beta_1q'$ for some $\beta_1>0$;
- $G^2$ if also $r''=\beta_1^2q''+\beta_2q'$ for some $\beta_2$.
For **Bézier pieces** of the same degree let $a$ be the last leg before $J$ and $b$ the first leg after it, and let the pieces take the times $h_1$ and $h_2$. Then
$$\begin{aligned}G^1&:\ b=\beta a,\ \beta>0,\\ C^1&:\ b=\frac{h_2}{h_1}\,a.\end{aligned}$$
Equal legs in line give $C^1$ **only for equal times**. In the plane a $G^1$ joint is $G^2$ exactly if the signed curvature agrees on both sides.`,
      idea: String.raw`**The legs carry the velocity.** A piece of degree $n$ that takes the time $h$ starts with velocity $n\,b/h$ and ends with $n\,a/h$. That gives both conditions on the legs.
**Why the $\beta$s.** Another clock on one piece changes $r'$ by a factor and adds to $r''$ a multiple of the velocity (7.1). $G^n$ says that some clock makes the joint $C^n$. So $C^1$ is the case $\beta_1=1$, and $C^2$ the case $\beta_1=1$, $\beta_2=0$. For regular pieces $C^n$ gives $G^n$, not the reverse.
**Curvature needs one more point.** Let $P_0=J,P_1,P_2$ be the first points of a piece of degree $n$, with $b=P_1-P_0$ and $c=P_2-P_1$. At $J$
$$\kappa=\frac{n-1}{n}\cdot\frac{b\times c}{\abs b^3}.$$
Handles kept in line fix $b$ and say nothing about $c$. So a smooth-looking joint can hide a jump of $\kappa$. The **curvature comb** shows it: each tooth is as long as the curvature there, on the outer side of the bend.
**Why anyone cares.** A mirror sends light by its normal. Where the curvature jumps, the normal turns at a new rate, and the picture in the mirror gets a kink.`,
      caption: String.raw`**Set the joint:** the page opens with a corner. Drag the points, or use the buttons in order. *Line up* gives $G^1$: the comb still jumps. *Match the speed* gives $C^1$, and it may still jump. *Match the curvature* gives $G^2$; *match the acceleration* gives $C^2$. Now change the time of the second piece: the drawing stays, $C^1$ and $C^2$ go, $G^2$ stays.
**Joints of a teapot:** the outlines of the Utah Teapot as printed. The body is shown enlarged at the joint you choose; the small frame says where. At its upper joint the legs have the ratio 4, so it is only $G^1$ for equal times. At its lower joint they are equal, yet the curvature doubles. On the spout the comb changes sides.
**A mirror shows it:** the outline looks smooth, but the stripes have a kink. The purple curve tells which point of the ceiling you see at each $x$: a kink in it gives a kink in the stripes, a gap gives a break. Match the curvature and the kink goes. Give the joint a corner of 2°, which the outline hardly shows: the stripes break.`,
      scope: String.raw`**Conditions.** The pieces are regular, and the curve does not pass $J$ a second time. The page treats two numbers that differ by less than one part in $10^9$ as equal.
**A comb has a free scale.** Only its jumps and its change of side mean something. We cut teeth that are too long, and the key says so. A very short leg gives a huge curvature although the joint counts as $G^1$.
**The teapot.** The numbers are those of Blinn’s table for the Utah Teapot, University of Utah, with the heights already multiplied by 0.75; ratios and curvatures are computed here. They are per drawing unit, and their sign belongs to the direction of travel. According to the university’s page, the version of 2026 was made curvature-continuous so that reflections look smooth.
**Handles.** Yuksel notes that Bézier handles offer no practical way to reach curvature continuity. B-splines (7.6) have it built in, but give up the handles.
**The mirror is our model,** not taken from a source. The sheet has the same outline everywhere along $y$. Its curvature is 0.2 before the joint. The reader looks straight down. Light tubes run at 45° across a ceiling at height 2 (the sheet is 1.6 wide), and light obeys the law of reflection. Whether an eye notices a kink depends on size and light.`,
      viz: jointViz,
    },
    {
      num: '7.8', kind: 'Definition', name: 'Rational Bézier curves and conics',
      deps: ['cg-7.3'], see: ['mech-8.7', 'art-1.11', 'num-4.2'], tags: ['rational curve', 'conic', 'circle'],
      refs: ['Shene, CS3621 notes, Rational Bézier Curves: Conic Sections', 'Farouki, The Bernstein polynomial basis: a centennial retrospective (lecture slides), slide 42', 'Crow 1987, The Origins of the Teapot, IEEE CG&A, January, p. 9', 'Yuksel, Blinn & Newell 2026, The Return of the Utah Teapot, p. 2', 'PBRT 4e §6.7 (syllabus guide; not a source for this topic)'],
      links: { 'Shene, course notes': 'https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/spline/NURBS/RB-conics.html', 'Farouki, slides': FAROUKI, 'Crow 1987': CROW, 'teapot paper 2026': RETURN },
      statement: String.raw`A **rational Bézier curve** gives each control point a weight $w_i$. In degree 2,
$$r(t)=\frac{\sum_i w_iP_i\,b_i(t)}{\sum_i w_i\,b_i(t)},$$
with $b_0=(1-t)^2$, $b_1=2t(1-t)$, $b_2=t^2$ and $0\le t\le1$.
Let the three points not lie in a line, with $w_0,w_2>0$ and $w_1\ne0$. If the denominator has no zero on $[0,1]$, the curve is an arc of a conic:
$$\begin{aligned}w_1^2<w_0w_2&:\ \text{ellipse},\\ w_1^2=w_0w_2&:\ \text{parabola},\\ w_1^2>w_0w_2&:\ \text{hyperbola}.\end{aligned}$$
With $w_0=w_2=1$ the middle weight is compared with 1. The arc is part of a **circle** if and only if the two legs are equally long and
$$\frac{w_1^2}{w_0w_2}=\cos^2\frac\theta2,$$
where the opening angle $\theta<180^\circ$ is defined by the angle $180^\circ-\theta$ at $P_1$. For $w_1>0$ the arc covers the angle $\theta$ of its circle, for $w_1<0$ the rest, $360^\circ-\theta$. For $\theta=90^\circ$ and weights $1,w,1$ this gives $w=\pm\sqrt2/2$.`,
      idea: String.raw`**Read it one dimension up.** Lift $P_i$ to $(w_iP_i,\,w_i)$. There the curve is an ordinary quadratic Bézier curve, a parabola in a plane. Dividing by the last coordinate looks at it from the origin. That view shows a conic.
**The denominator decides the type.** The curve runs to infinity where
$$w_0(1-t)^2+2w_1t(1-t)+w_2t^2=0.$$
Its discriminant has the sign of $w_1^2-w_0w_2$. So there are no zeros (a closed curve), one double zero, or two. For weights $1,1,1$ the double zero sits at $t=\pm\infty$.
**The shoulder.** With weights $1,w,1$ and $t=\frac12$ the curve is at $X=(M+wP_1)/(1+w)$, where $M$ is the middle of the chord. So $X$ lies at the fraction $w/(1+w)$ of the way from $M$ to $P_1$, and you can drag the weight directly.
**Why weights are needed.** Suppose polynomials satisfy $x^2+y^2=1$. The leading terms of $x^2$ and $y^2$ are both squares and cannot cancel, so $x$ and $y$ are constant. No ordinary Bézier curve, of any degree, is an arc of a circle.`,
      caption: String.raw`**Turn the weight:** drag X or the slider. Watch the teal rest of the conic: closed for $w<1$, open at $w=1$, in two branches for $w>1$. The plot of the denominator shows why. At $w=0$ only the chord is left; below 0 the arc on the other side appears, outside the triangle.
**An exact arc of a circle:** press *make it a circle*. The error line lies on zero. The gold dots mark equal steps of $t$, and they are not equal angles. Weights 1, 1, 2 draw the same arc with other steps: $t=½$ is at 59% of the angle instead of 50%.
**Without weights:** cubic pieces, with the error enlarged. The midpoint rule for four arcs has legs 0.552285 and an error of 0.0273%. The best legs bring 0.0196%; the teapot’s 0.56 brings 0.41%. Double the arcs: the error falls about 64 times.`,
      scope: String.raw`**The weights are not unique.** Only $w_1^2/(w_0w_2)$ fixes the conic. Multiplying $w_0,w_1,w_2$ by $1,c,c^2$ changes the timing alone.
**The triangle matters too.** At $w=\sqrt2/2$ another triangle gives an arc of an ellipse, not of a circle.
**Range of the weights.** With positive weights the denominator is positive on $[0,1]$ and the curve stays in the triangle. With $w_0=w_2=1$ and $-1<w<0$ it leaves the triangle but stays finite. At $w\le-1$ it runs through infinity; the slider stops before that.
**One quadratic is not a circle.** With positive weights and finite points the opening angle stays below 180°.
**Projection.** Rational curves stay rational Bézier curves under perspective maps, if points and weights are changed together and the new denominator stays positive on $[0,1]$. Ordinary Bézier curves are safe only under affine maps: a parabola seen in perspective needs weights.
**Numbers.** All errors are computed here and measured along the radius. The leg 0.5523 is derived in Crow’s article. The teapot’s authors state an error below 0.41% of the radius; to more digits we find 0.409%.
We found no history of the subject that we could read, so no inventor is named.`,
      viz: conicViz,
    },
    {
      num: '7.9', kind: 'Definition', name: 'Tensor-product patches',
      deps: ['cg-7.3'], see: ['num-5.6', 'ladr-9.71', 'dg-6.7'], tags: ['bicubic patch', 'utah teapot', 'tangent plane'],
      credit: 'Paul de Casteljau, 1963 (internal at Citroën, after Müller 2024); teapot: Martin Newell, 1974–75',
      refs: ['Shene, CS3621 notes, Bézier Surfaces: Construction', 'Blinn 1987, What, Teapots Again?, IEEE CG&A, September, pp. 61–63', 'Crow 1987, The Origins of the Teapot, IEEE CG&A, January, pp. 8–9', 'Yuksel, Blinn & Newell 2026, The Return of the Utah Teapot, pp. 1–2', 'Müller 2024, A tour d’horizon of de Casteljau’s work, CAGD 113, 102366', 'PBRT 4e §6.6 (syllabus guide; that section is about bilinear patches)'],
      links: { 'Shene, course notes': 'https://pages.mtu.edu/~shene/COURSES/cs3621/NOTES/surface/bezier-construct.html', 'Blinn 1987': BLINN, 'Crow 1987': CROW, 'teapot paper 2026': RETURN, 'Utah Teapot, terms of use': TEAPOT, 'Müller 2024': 'https://arxiv.org/pdf/2408.13125' },
      statement: String.raw`A **bicubic Bézier patch** has sixteen control points $P_{ij}$, with $i,j=0,\dots,3$. For $0\le u,v\le1$
$$S(u,v)=\sum_{i=0}^3\sum_{j=0}^3P_{ij}\,b_i(u)\,b_j(v),$$
with the cubic Bernstein polynomials $b_i$. The weights are not negative and add up to 1, so the patch stays in the convex hull of its points. It passes through the four corner points, and each border is a Bézier curve of the four points beside it.
**No local control.** Inside the square every weight is positive. So moving *one* control point moves *every* inner point of the patch. The weight of an inner control point peaks at $(4/9)^2\approx0.198$, at $u=i/3$, $v=j/3$.
**Other bases.** The same construction works with any two families of functions of one variable. With B-splines the control is local.`,
      idea: String.raw`**A curve of curves.** Fix $u$. Each row $j$ of four points gives one point $Q_j(u)$ on its own Bézier curve, and
$$S(u,v)=\sum_{j=0}^3Q_j(u)\,b_j(v).$$
So run de Casteljau’s algorithm four times along $u$ and once along $v$. Finite sums may be taken in either order, so $v$ first gives the same point. The product of the two families gives the name.
**The normal** is $S_u\times S_v$, wherever this is not zero.
**Joining patches.** Two patches that share four border points share the border curve. Across the border the direction of the surface comes from the *next* row of points. If each of these points continues its partner’s leg in a straight line through the border, with one and the same ratio for all four, the tangent planes agree along the whole border. This is enough, but not necessary. At a corner where four patches meet, both pairs of borders make their demands on the same four inner points at once.
**The teapot’s body** comes from an outline of three cubics (7.7). Each of its ten points is turned into a near-circle, four cubic arcs with legs of 0.56 times the radius (7.8). Three pieces times four quarters give 12 patches.`,
      caption: String.raw`**Move one point:** drag any control point up or down, or choose it by its numbers and set its height. Orange shows where it counts. On the Bézier patch the orange fades but never ends. Take the B-spline surface: a corner point such as $i=j=0$ acts on 1 of 16 pieces, the middle point on all 16, but weakly at the rim.
**Curves of curves:** move $u$ and $v$, then change the order. The coloured curves change, the gold point does not. The table shows the sixteen shares.
**A teapot of 28 patches:** pull the patches apart and show their control points. Two points of one patch are pushed out. The borders stay closed, but three seams are creases: the one above and those at both sides. Below, the planes still agree. Set the push to 0, and the tangent planes agree again. Dragging the background turns each picture.`,
      scope: String.raw`**What “local” means.** An inner control point of a bicubic patch has a weight above 0.01 on 75% of the parameter square, a corner point on 45%. These shares belong to the square, not to the area of the surface.
**The B-spline surface** has $7\times7$ points and four equal spans each way. A point acts on at most $4\times4$ pieces.
**Normals can fail.** At the top of the lid a whole row of points falls on one place. There $S_u\times S_v=0$, although the surface has a tangent plane.
**The data.** Utah Teapot, modelled by Martin Newell at the University of Utah in 1974–75 with 28 patches and no bottom. The university’s page allows any use and asks for this credit. We build the patches from the numbers in Blinn’s tables, with the legs 0.56 found in Crow’s list. Crow’s version of 1987 adds four patches for a bottom.
**Why it is squat.** Blinn multiplied the heights by $3/4$. The authors of 2026, Blinn among them, reject the story that this only made up for pixels that were not square. By their account Blinn was showing a visitor how scaling works and liked the result.`,
      viz: patchViz,
    },
    {
      num: '7.10', kind: 'Algorithm', name: 'Subdivision surfaces',
      deps: ['cg-7.5', 'cg-3.3'], see: ['graph-4.2.9', 'nla-6.1', 'dg-6.7'], tags: ['catmull–clark', 'loop', 'eigenvalues', 'extraordinary vertex'],
      credit: 'Catmull & Clark, 1978; Doo & Sabin, 1978; Loop, 1987',
      refs: ['Zorin & Schröder (eds) 2000, Subdivision for Modeling and Animation, SIGGRAPH course notes, pp. 70–81', 'Loop 1987, Smooth Subdivision Surfaces Based on Triangles, thesis, University of Utah, pp. 22–50', 'Reif & Peters 2006, Structural Analysis of Subdivision Surfaces, pp. 149–190', 'Peters & Reif 1998, SIAM J. Numer. Anal. 35(2), 728–748 (abstract only)', 'Stam 1998, Exact Evaluation of Catmull–Clark Subdivision Surfaces, pp. 1–2', 'DeRose, Kass & Truong 1998, Subdivision Surfaces in Character Animation (abstract only)', 'Catmull & Clark 1978 and Doo & Sabin 1978, Computer-Aided Design 10(6), 350–360 (not read; rules taken from Zorin and Loop)', 'PBRT 4e §6.5 (syllabus guide; that section is about triangle meshes)'],
      links: { 'course notes 2000': 'http://mrl.nyu.edu/publications/subdiv-course2000/coursenotes00.pdf', 'Loop 1987': 'https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/thesis-10.pdf', 'Reif and Peters 2006': 'https://www.cise.ufl.edu/research/SurfLab/papers/05injchar.pdf', 'Peters and Reif 1998': 'https://api.crossref.org/works/10.1137/S0036142996304346', 'Stam 1998': 'https://www.dgp.toronto.edu/people/stam/reality/Research/pdf/sig98.pdf', 'DeRose, Kass and Truong 1998': 'https://history.siggraph.org/learning/subdivision-surfaces-in-character-animation-by-derose-kass-and-truong/' },
      statement: String.raw`Start with a closed mesh and refine it again and again by fixed averages.
**Catmull–Clark.** Each face gets its centroid. Each edge gets the mean of its two ends and the two new face points. A vertex $S$ with $N$ edges moves to
$$S'=\frac{Q+2R+(N-3)\,S}{N},$$
where $Q$ is the mean of the new face points and $R$ the mean of the edge midpoints around it. After one step all faces are quadrilaterals.
**Loop**, for triangles. Each edge gets $\frac38$ of both ends and $\frac18$ of both opposite corners. A vertex keeps the weight
$$a_N=\Bigl(\frac38+\frac14\cos\frac{2\pi}N\Bigr)^2+\frac38,$$
and its $N$ neighbours share the rest.
**Limit.** Both sequences converge. The limit surface is $C^2$ except at **extraordinary** vertices ($N\ne4$ for Catmull–Clark, $N\ne6$ for Loop). There it is $C^1$ for generic data.`,
      idea: String.raw`**Regular parts are splines.** Where every vertex has 4 edges, one Catmull–Clark step is knot insertion (7.6) for a uniform bicubic B-spline surface. That is where $C^2$ comes from. Steps create no new extraordinary vertices once all faces are quadrilaterals, and none at all for Loop. So there are finitely many, each alone in ever larger regular surroundings.
**At an extraordinary vertex** one step maps the points around it by a fixed matrix. Its eigenvalues tell the rest.
- The eigenvalue 1 gives the limit point. For quadrilaterals it is the vertex, its edge neighbours and its diagonal neighbours with weights $N^2:4:1$, divided by $N(N+5)$.
- The double eigenvalue $\lambda$ gives the tangent plane: the ring shrinks by $\lambda$ in each step.
- The next one, $\mu$, gives the bend. Heights shrink by $\mu$, squared distances by $\lambda^2$, so the curvature changes by $\mu/\lambda^2$ per step.
**The $C^1$ test** (Reif) needs $1>\lambda>\abs\mu$ *and* a flat map, drawn by the two eigenvectors of $\lambda$, that is regular and one-to-one. The eigenvalues alone do not suffice.`,
      caption: String.raw`**Refine a mesh:** raise the refinements. The red vertices stay as they are in number, except in a first Catmull–Clark step on faces that are not quadrilaterals. The gold point falls on the plot. The ring has no red vertices at all. Drag to turn the mesh.
**One corner, enlarged:** each step magnifies the net by $1/\lambda$ sideways and $1/\lambda^2$ upwards, with the tangent plane laid flat. This keeps a paraboloid as it is. With 4 edges (Catmull–Clark) or 6 (Loop) the shape settles. With more edges it grows without end. So it does for Loop with 3 edges, and there it is fastest. For Catmull–Clark with 3 edges it dies out, slowly.
**Choose the weight yourself:** a raised tip on a flat ring, by Loop’s rule with any weight. With three triangles and $a=\frac58$ the tip keeps its shape for ever. Take Loop’s weight and it flattens. With other numbers of triangles $\frac58$ works for this tip too.`,
      scope: String.raw`**The limit is meant,** not the mesh on the screen. A finite run shows it and proves nothing. The proofs are cited: Peters and Reif for $C^1$ of Catmull–Clark. For Loop’s scheme the course notes credit Schweitzer. Boundaries need rules of their own; here all meshes are closed.
**No interpolation, no sphere.** The surface shrinks away from the mesh. The cube with corners $\pm1$ has its limit corners at $\pm\frac12$. At level 5 its vertices are still between 0.840 and 0.866 from the centre, and it encloses 2.62 instead of 8.
**Curvature.** The largest $\mu/\lambda^2$ is 0.991, 1, 1.124, 1.220 for Catmull–Clark with $N=3,4,5,6$. For Loop it is 1 for $N=4,5,6$ and 1.133 for 7. For $N=3$ our own calculation with two rings finds 2: the curvature diverges there too. Loop’s table prints 0 in this place, because it looks at one ring. All ratios are computed here.
**The last mode** tests one kind of data and one eigenvalue. Loop gives its bounds as $-\frac14\cos\frac{2\pi}N<a<\frac34+\frac14\cos\frac{2\pi}N$.
**Meshes** are our own. For Loop’s rule quadrilaterals are first cut in two. A misprint in Loop’s thesis (3.2) gives $R$ the weight $1/N$ instead of $2/N$.
**Use.** Stam showed in 1998 that Catmull–Clark surfaces can be evaluated exactly without refining. DeRose, Kass and Truong described their use in the film *Geri’s Game*.`,
      viz: subdivisionViz,
    },
  ],
};
