// Partial Differential Equations, chapter 7, part b: 7.5–7.8. Views in ch07b.viz.js, models in ch07b.model.shared.js, data in ch07b.data.shared.js.
import { courantViz, rayleighViz, ritzViz, completeViz } from './ch07b.viz.js';

const LAUGESEN = 'https://arxiv.org/pdf/1203.2344', BT = 'https://people.maths.ox.ac.uk/trefethen/publication/PDF/2005_112.pdf', KREJ = 'https://arxiv.org/pdf/2609.28602', RAYLEIGH = 'https://archive.org/download/theorysound06raylgoog/theorysound06raylgoog_djvu.txt';

export default {
  collection: 'pde', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Courant’s nodal domain theorem',
      deps: ['pde-7.4', 'pde-5.15', 'ode-4.13'], see: ['waves-2.6', 'pde-7.6', 'ode-4.14'], tags: ['nodal domains', 'eigenfunctions', 'Pleijel'], credit: 'Courant, 1923; Pleijel, 1956 (the bound far up the list)',
      refs: ['Strauss ch. 10 (syllabus guide; not read for this page)', 'Bérard & Helffer, Courant’s property for the square', 'Bérard & Helffer, On Courant’s nodal domain property for linear combinations of eigenfunctions, Parts I and II', 'Polterovich, Pleijel’s nodal domain theorem for free membranes', 'Courant 1923, Pleijel 1956, and Gladwell & Zhu on the footnote (not read; known from the papers above)'],
      links: { 'the square': 'https://arxiv.org/pdf/1402.6054', 'sums of modes': 'https://arxiv.org/pdf/1705.03731', 'the footnote': 'https://arxiv.org/pdf/1803.00449', pleijel: 'https://arxiv.org/pdf/0805.1553', 'small gain': 'https://arxiv.org/pdf/1308.4422', 'free square': 'https://arxiv.org/pdf/1410.6702' },
      statement: String.raw`Let $\Omega$ be a bounded connected domain and $-\Delta u=\lambda u$ in $\Omega$, $u=0$ on the edge. List the eigenvalues in order, each as often as it has independent modes:
$$\lambda_1<\lambda_2\le\lambda_3\le\cdots$$
The **nodal domains** of $u$ are the connected pieces left when the lines $u=0$ are taken out. Let $\nu(u)$ be their number. If $u$ belongs to the eigenvalue $\lambda_n$, then
$$\nu(u)\le\min\{k:\lambda_k=\lambda_n\}\le n.$$
This is a bound from above and no more: the $n$-th mode need not have $n$ pieces. Far up the list the bound is never reached. For plane domains, with $u_n$ the $n$-th mode, Pleijel proved
$$\limsup_{n\to\infty}\frac{\nu(u_n)}{n}\le\frac{4}{j_{0,1}^2}\approx0.692,$$
with $j_{0,1}=2.4048$ the first zero of $J_0$.`,
      idea: String.raw`Let $k$ be the first place of the value $\lambda$, so $\lambda_{k-1}<\lambda$. Suppose $u$ had more than $k$ pieces. On each piece, $u$ is itself a first mode with the value $\lambda$. Take the first $k$ pieces, multiply $u$ by its own constant on each, and put zero on all others. With $k$ constants one can make this sum orthogonal to the $k-1$ modes below. Its Rayleigh quotient (7.6) is still $\lambda$. But $\lambda$ is the least quotient among functions orthogonal to those modes, so the sum is itself a mode. A mode that is zero on a whole open piece is zero everywhere on a connected domain (unique continuation). That is a contradiction.
Pleijel’s bound adds two facts. Every piece carries $\lambda$ as its first eigenvalue, so it has at least the area $\pi j_{0,1}^2/\lambda$ (Faber–Krahn, 7.11). And the place $n$ grows like area $\times\lambda/4\pi$ (Weyl, 7.10). Dividing gives $4/j_{0,1}^2$.
On a string the $n$-th mode has exactly $n$ pieces (ode-4.13). In the plane pieces can join around a corner, and equality is rare.`,
      caption: String.raw`**Count the pieces:** go up the list. The red steps are the limit, the blue marks the count. Where one value has two modes, mix them: the count changes, so the plot shows a range and not a point. On the square only places 1, 2 and 4 reach the limit; the L-shape also reaches 3. Then drag the corners of your own drum and try to break the limit. Where the computation cannot settle a count, the page says so and draws a range.
**Far up the list:** move the place up. The purple line, the highest ratio still to come, sinks towards 2/π for every rectangle. The disc stays lower.
**Add two modes:** the limit is for one eigenvalue. Raise $a$ from 0 past 1: the sum of the first two modes of a triangle falls into three pieces. The string never has more than two.`,
      scope: String.raw`Dirichlet condition throughout. The square, disc and triangle use exact modes. The modes of the L are sums of Fourier–Bessel functions, zero on the edge to about $10^{-8}$; those that are products of sines are exact. Ranges are over whole degrees of mixture.
**Your own drum** is computed with 150 polynomials, and exactly if it is a rectangle; then every fifth degree is tried. Its angles stay between 45° and 140° and it cannot be very thin, because sharp corners and thin drums spoil the computation. In a test on 117 random drums no value was more than 0.4% too high. A second run with 104 polynomials shows the possible error. If it changes the count, the count is marked as not settled. Of 2,340 places, 6 counts passed as settled differed by one piece from a run with 300 polynomials, all from place 17 on. Near a corner the computed mode can have tiny false pieces. A piece smaller than half of what Faber–Krahn (7.11) demands is therefore not counted. The limit itself is never used to correct a count.
**Pictures are not proof.** That the square reaches equality only at 1, 2 and 4 is a theorem: Pleijel gave the argument, and Bérard and Helffer closed a gap in it. For the disc, the triangle and the L, this page only checks the first 20 places. For a free (Neumann) square the places are 1, 2, 4, 5 and 9.
Pleijel’s bound is about the limit. Single early modes lie above it: 9 pieces at place 11 on the square. It is not the best possible; Bourgain lowered it by about $3\cdot10^{-9}$. Rectangles reach $2/\pi$, and this is conjectured to be the best. To avoid repeated values, the sides here have the ratio shown plus $\sqrt2/1000$.
**The false version.** A footnote in Courant and Hilbert’s book says that any combination of the first $n$ modes has at most $n$ pieces, and cites Herrmann’s dissertation. Gladwell and Zhu, cited by Bérard and Helffer, report that the dissertation does not contain it. It holds on a string; Arnold noticed the trouble in higher dimensions. The triangle here is Bérard and Helffer’s example. They state three pieces for $1\le a\le1.1$; the rest of the range is computed here.`,
      viz: courantViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Eigenvalues are minima of the Rayleigh quotient',
      deps: ['pde-5.15', 'ode-4.14'], see: ['nla-5.10', 'nla-6.4', 'mech-11.10', 'pde-7.7'], tags: ['Rayleigh quotient', 'variational principle', 'min–max'], credit: 'Rayleigh, 1877; for the min–max form authors name Poincaré, Fischer, Weyl and Courant',
      refs: ['Strauss §11.1 (syllabus guide; not read for this page)', 'Laugesen, Spectral Theory of Partial Differential Equations, ch. 9–10', 'Rayleigh 1877, The Theory of Sound I, §§88–89', 'Thesis arXiv 1712.10074, §5.3.1 (on the disputed credit)', 'Betcke & Trefethen 2005, SIAM Review 47, 469'],
      links: { notes: LAUGESEN, rayleigh: RAYLEIGH, 'who found min–max': 'https://arxiv.org/pdf/1712.10074', 'first mode': BT },
      statement: String.raw`Let $\Omega$ be a bounded domain and let $w\neq0$ have finite energy and be **zero on the edge** ($w\in H^1_0(\Omega)$). Its Rayleigh quotient is
$$R[w]=\frac{\int_\Omega|\nabla w|^2}{\int_\Omega w^2}.$$
The least Dirichlet eigenvalue is its minimum:
$$\lambda_1=\min_{w}R[w],$$
and only first eigenfunctions reach it. The later ones are given by spaces of trial functions: $S$ runs over all linear spaces of dimension $j$,
$$\lambda_j=\min_{\dim S=j}\;\max_{0\ne w\in S}R[w].$$
So any one sheet gives a bound from above for $\lambda_1$. For $\lambda_2$ one needs a whole plane of sheets and the **highest** quotient in it.`,
      idea: String.raw`Write $w=\sum d_nu_n$ in orthonormal modes (7.8). Then $\int w^2=\sum d_n^2$, and integrating by parts, where the zero edge is used, gives $\int|\nabla w|^2=\sum\lambda_nd_n^2$. So
$$R[w]=\frac{\sum\lambda_n\,d_n^2}{\sum d_n^2}$$
is an average of the eigenvalues with the weights $d_n^2$. No average lies below the least value, and it equals $\lambda_1$ only if all the weight sits there.
In a plane of sheets there is always one that is orthogonal to $u_1$: two unknowns, one equation. Its average has no $\lambda_1$ in it, so it is at least $\lambda_2$. The highest quotient in the plane is therefore at least $\lambda_2$ too. The plane of $u_1$ and $u_2$ reaches it.
The minimum is flat. An error of size $\varepsilon$ in the shape changes $R$ only by about $\varepsilon^2$. A good number is therefore no proof of a good shape. That is why rough guesses work so well.`,
      caption: String.raw`**Shape a sheet:** pick a peg on the map or by slider and set its height. The gold line is the quotient, the balance point of the blue shares; it never passes the green line. Go downhill step by step: the high modes leave first. Change the drum too. Then lift the rim. A rim that is not zero is not allowed, and if you lift it far enough the quotient falls through the limit: from the start sheet on the square at about 0.32.
**The second value:** two sheets A and B span a plane, and the curve shows the quotient of every mixture. Move the tops to push the purple point down. It stops above $\lambda_2$. The pink point shows why: it has no first mode in it. Your own mixture may well lie below the red line.`,
      scope: String.raw`Both conditions matter. A constant has quotient 0 and is ruled out by the edge; a sheet with a jump has infinite energy. Making the sheet twice as high changes nothing, since both integrals grow by the same factor. If the domain is connected, $\lambda_1$ is simple and its mode keeps one sign. Other modes are stationary points of $R$, not minima.
The sheet is a polynomial through nine pegs. The true modes of the drum are computed with 100 polynomials, so the $\lambda_1$ shown is itself very slightly high; on the square it is right to all printed figures. The highest of those modes are only rough. Shares below 0.001% are not drawn; if more than that lies beyond the right edge of the plot, the page says how much. In the second view A and B are products of two cubic humps, and all integrals are exact.
**History.** Rayleigh had the stationary value and the one-sided error in 1877: with a guessed shape, the period comes out too small. For a string of length 1 the tent gives 12, the parabola 10 and the best power 9.899, against $\pi^2=9.870$. The min–max form is usually credited to Fischer (1905) and Courant (1920). Weinberger names Poincaré and Courant–Weyl, and others give Weyl (1912) a key part. The originals were not read here. The one-dimensional case is ode-4.14.`,
      viz: rayleighViz,
    },
    {
      num: '7.7', kind: 'Method', name: 'Rayleigh–Ritz approximation of eigenvalues',
      deps: ['pde-7.6'], see: ['pde-7.5', 'nla-5.10', 'waves-2.6'], tags: ['Rayleigh–Ritz', 'finite elements', 'bounds', 'L-shape'], credit: 'Rayleigh, 1877; Ritz, 1909; Fox, Henrici & Moler, 1967 (the L-shape)',
      refs: ['Strauss §11.2 (syllabus guide; not read for this page)', 'Laugesen, Spectral Theory of Partial Differential Equations, ch. 9', 'Betcke & Trefethen 2005, SIAM Review 47, 469', 'Carstensen & Gedicke 2014, Guaranteed lower bounds for eigenvalues', 'Liu 2015, A framework of verified eigenvalue bounds for self-adjoint differential operators (not read; known from Liu & Plum, arXiv 2512.23182)', 'Jones, arXiv 1602.08636, Table III', 'Ritz 1909; Fox, Henrici & Moler 1967 (not read; known from later papers)'],
      links: { notes: LAUGESEN, 'L-shape': BT, 'lower bounds': 'https://www.ins.uni-bonn.de/media/public/publication-media/CG_2014.pdf?pk=1442', 'where the sharper constant is quoted': 'https://arxiv.org/pdf/2512.23182', 'many digits': 'https://arxiv.org/pdf/1602.08636' },
      statement: String.raw`Choose trial functions $\varphi_1,\dots,\varphi_N$ that are zero on the edge and have finite energy. With
$$\begin{aligned}K_{ij}&=\int_\Omega\nabla\varphi_i\cdot\nabla\varphi_j,\\ M_{ij}&=\int_\Omega\varphi_i\varphi_j,\end{aligned}$$
solve $Kc=\Lambda Mc$. The results $\Lambda_1\le\dots\le\Lambda_N$ are the **Ritz values**, and
$$\lambda_j\le\Lambda_j\qquad(j\le N).$$
(a) This bound from above needs trial functions that are allowed ones, and **exact integrals**.
(b) If functions are only added, never dropped, no $\Lambda_j$ can rise.
(c) $\Lambda_j\to\lambda_j$ needs more: the functions must be able to come close to the true mode.
How close the result is, the method does not say. That needs a bound from below.`,
      idea: String.raw`The Ritz values are the min–max of 7.6, taken only over spaces inside the span of the trial functions. Fewer spaces to choose from cannot give a smaller minimum: hence (a). A larger span offers more: hence (b).
**Finite elements** take the heights at the nodes of a mesh as unknowns, with flat triangles between. The error in $\Lambda_1$ is the square of the error in slope. For a smooth mode it falls as $h^2$, where $h$ is the size of the triangles. In the L the slope of the first mode is infinite at the inner corner, where $u$ grows like $r^{2/3}$. Even triangles then give only $h^{4/3}$. Crowding them at the corner brings $h^2$ back.
**From below.** Let the triangles be joined only at the middles of their sides (Crouzeix–Raviart). These functions tear, so they are not allowed ones, and their value $\lambda_{CR}$ may lie on either side. But the tearing can be bounded, which gives a sure lower bound,
$$\frac{\lambda_{CR}}{1+\kappa^2h^2\lambda_{CR}}\le\lambda_1,$$
with $\kappa=0.1893$ and $h$ the longest side of a triangle.`,
      caption: String.raw`**Refine the mesh:** double the cells. On the square the error is divided by about 4 each time, on the L by less and less. Switch on the crowding and the rate comes back. **From both sides:** each bar is a range that must hold the true value. Go to finer meshes and watch it close in. The picture is drawn to the size of your bar; a wider bar ends in an arrow with the number it goes on to, and points outside are left out. The purple points are the common five-point differences: below the true value on the square, above it on most meshes of the L. Nothing in that method tells you which. **Add smooth functions:** each new polynomial adds one value on top and can only lower those below it. The left picture shows the newest one, and the text which value it lowers most. Then take functions that get finer only in x: the values still fall, but to the wrong number. Keep only the newest four: values rise again, yet stay above the true ones.`,
      scope: String.raw`Dirichlet condition. The L is made of three unit squares; its first eigenvalue is 9.6397238440219. Each cell is cut by its rising diagonal, as drawn. With the other diagonal the numbers differ: 14.079 instead of 13.199 on the coarsest mesh. Doubling an even mesh gives nested spaces; the crowded meshes are not nested, but their values are still bounds from above.
At 128 cells the even mesh of the L still gains a factor of 2.72, not yet the 2.52 of the slope −4/3. The values for 2 to 128 cells were computed beforehand; the picture is computed on your device. The bounds hold up to rounding in the arithmetic: they are not a computer-assisted proof. Carstensen and Gedicke (2014) proved such a bound with the constant 0.4394. The sharper 0.1893, also for any triangulation, is due to Liu (2015; not read, quoted from a 2025 preprint by Liu and Plum). On a square cut into two triangles the uncorrected value is 24, above the true 19.739, so it is no lower bound.
**The L-shape.** Fox, Henrici and Moler reached eight digits in 1967 with Bessel functions fitted to the corner, helped by the symmetry of the L. Betcke and Trefethen (2005) repaired the method for the general case and gave
$$\begin{aligned}\lambda_1&\ge9.6397238440216,\\ \lambda_1&\le9.6397238440222.\end{aligned}$$
Jones computed 1,001 digits, “believed to be correct”. The true mode is drawn here. The well-known company logo of the same shape is not a true mode: it does not vanish on the whole edge.`,
      viz: ritzViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'Completeness of Dirichlet eigenfunctions',
      deps: ['pde-7.6', 'fa-12.30'], see: ['pde-4.6', 'pde-4.7', 'sig-4.4', 'sig-4.14', 'ode-4.10'], tags: ['completeness', 'Parseval', 'Gibbs phenomenon', 'compactness'], credit: 'Rellich (the compactness behind it)',
      refs: ['Strauss §11.3 (syllabus guide; not read for this page)', 'Laugesen, Spectral Theory of Partial Differential Equations, ch. 4', 'Krejčiřík 2026, Spectral geometry, Theorem 4.9 and Example 4.10 (on the Neumann condition)'],
      links: { notes: LAUGESEN, 'free edges': KREJ },
      statement: String.raw`Let $\Omega$ be **any bounded domain**. Its Dirichlet eigenfunctions $u_1,u_2,\dots$ can be chosen orthonormal, and then they are a **basis of** $L^2(\Omega)$. For every $f$ with $\int f^2<\infty$ put $d_n=\int_\Omega f\,u_n$. Then
$$\int_\Omega\Bigl(f-\sum_{n\le N}d_nu_n\Bigr)^2\longrightarrow0.$$
The rest is exactly the part of $\int f^2$ that the other modes hold (Parseval):
$$\begin{aligned}&\int_\Omega\Bigl(f-\sum_{n\le N}d_nu_n\Bigr)^2\\&\qquad=\int_\Omega f^2-\sum_{n\le N}d_n^2.\end{aligned}$$
If $f$ is zero on the edge and has finite energy ($f\in H^1_0$), the slopes converge in the same sense. This is convergence **in the mean**. It does not say that the sum is close to $f$ at every point.`,
      idea: String.raw`Solve $-\Delta v=f$ with $v=0$ on the edge, and call the solution $v=Gf$. This operator $G$ is symmetric. It is also **compact**: a bounded set of $f$ gives solutions with bounded energy, and such a set has sequences that converge in the mean (Rellich). A compact symmetric operator has an orthonormal basis of eigenvectors (fa-12.30), and those of $G$ are the $u_n$, with eigenvalues $1/\lambda_n$.
The Rayleigh quotient gives a second way. Let $f$ be zero on the edge. What is left after $N$ modes is orthogonal to all of them, so its quotient is at least $\lambda_{N+1}$. Its energy is at most that of $f$, so its mean square is at most
$$\frac{1}{\lambda_{N+1}}\int_\Omega|\nabla f|^2\to0.$$
This needs $\lambda_N\to\infty$, which again comes from compactness: infinitely many orthonormal modes with bounded energy would have a sequence that converges in the mean, and orthonormal functions cannot do that. A general $f$ with $\int f^2<\infty$, such as the flat sheet, can be approximated in the mean by functions that are zero on the edge and have finite energy. Partial sums never enlarge the mean square, so the result carries over.
Every mode is zero on the edge, and so is every finite sum. If $f$ is not, the sum must climb from 0 to $f$ in an ever narrower strip. The strip loses its area, so the mean error dies. The crest beside it keeps its height.`,
      caption: String.raw`**Rebuild a function:** choose or draw one and add waves. The bar shows how much of $\int f^2$ the modes hold; the readout compares it with the miss measured point by point. Then forbid the first mode. All others together cannot replace it: the basis has nothing to spare. **Look at the edge:** raise the number of waves for the flat sheet. The first crest moves to the edge but does not die out: its height settles at 1.179, and at 1.390 on the cut from the corner. Stretch the edge to see that its shape stays the same. On the map of the corner the thin lines join the points where the sum is exactly 1; the patches of stronger colour stand above it. The tent, which is zero on the edge, has no such crest. **On your own drum:** the theorem is not about squares. Move the corners; the modes of the new drum rebuild the function as well.`,
      scope: String.raw`Dirichlet needs no smooth boundary. For **free** (Neumann) edges a bounded domain is not enough. A bounded chain of rooms joined by ever thinner passages can fail to have such a basis; Krejčiřík names Fraenkel (1979) for it.
On the square the modes are $2\sin m\pi x\,\sin k\pi y$, and “up to $K$ half waves” takes $m,k\le K$, that is $K^2$ modes. That is not the order of the eigenvalues, but the limit is the same for any order. A drawn function is constant on $24\times24$ cells, so its coefficients are exact. The points used for the measured miss are the middles of $96\times96$ cells, which is why it can differ a little from the exact figure.
For the flat sheet the miss falls only like $K^{-1/2}$: 58.6% of the size of $f$ with one mode, 28.1% up to 9 waves, 10.0% up to 79. For the smooth dome it is 5.4% with one mode and 0.14% up to 9.
The crest limits are $\frac2\pi\int_0^\pi\frac{\sin t}{t}\,dt=1.179$ and its square, computed here. This is the Gibbs phenomenon (sig-4.4); averaging the partial sums removes it (sig-4.14). Your own drum is computed with 169 polynomials (121 while you drag), and its 60 modes are used in order; the last of them are less exact. That does not touch Parseval’s sum, since the computed modes are orthonormal too.`,
      viz: completeViz,
    },
  ],
};
