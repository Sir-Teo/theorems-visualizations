// Partial Differential Equations — Chapter 7: eigenvalue problems in the plane and in space (7.1–7.4; later lessons in ch07-b.js and ch07-c.js).
import { drumViz, sphereViz, ballViz, nodalViz } from './ch07.viz.js';

const RAYLEIGH = 'https://archive.org/details/theorysound09raylgoog';
const BOURGET = 'https://www.numdam.org/item/ASENS_1866_1_3__55_0.pdf';

export default {
  collection: 'pde', chapter: 7,
  title: 'Eigenvalue problems in the plane and in space',
  summary: String.raw`In more than one dimension, separating the variables leads to one question: for which numbers $\lambda$ does $-\Delta u=\lambda u$ have a solution other than zero that obeys the edge condition? For a round drum the answer uses Bessel functions, for a sphere spherical harmonics, for a ball both. Several patterns can share one $\lambda$, and mixing them moves the still lines about. The later lessons ask what holds for every shape: how many regions a pattern can have, why each eigenvalue is a least value of a ratio of energies, and how that yields computed bounds. They show that the modes together build every function, that a smaller drum sounds higher and a round one lowest for its area, how fast the eigenvalues grow, and that their list need not give the shape away.`,
  items: [
    {
      num: '7.1', kind: 'Model', name: 'Vibrations of a drumhead',
      deps: ['pde-4.1', 'ode-4.4'], see: ['music-3.7', 'music-3.8', 'waves-2.7', 'waves-2.6'], tags: ['membrane', 'Bessel functions', 'normal modes'], credit: 'Euler, work of 1761–1766; Poisson, 1820s; tables and measurements by Bourget, 1866',
      refs: ['Strauss §10.2 (syllabus guide; not read for this page)', 'Bourget 1866, Ann. sci. École norm. sup. (1) 3, 55–95', 'Rayleigh 1894, The Theory of Sound I, §§206, 212–213a', 'Watson 1922, Theory of Bessel Functions, §1.3', 'Euler, E302 (not read; dates from the Euler Archive)', 'Poisson (not read; known from Rayleigh and Bourget)'],
      links: { bourget: BOURGET, rayleigh: RAYLEIGH, watson: 'https://archive.org/details/treatiseontheory00watsuoft', euler: 'https://scholarlycommons.pacific.edu/euler-works/302/' },
      statement: String.raw`An ideal membrane has tension $T$ and mass $\sigma$ per area. Its small deflection $u$ obeys
$$u_{tt}=c^2\Delta u,\qquad c=\sqrt{T/\sigma}.$$
If it is held still on a circle of radius $a$, its modes are
$$\begin{gathered}J_m\!\left(\frac{j_{mn}r}{a}\right)\cos m\theta,\\ \omega_{mn}=\frac{c\,j_{mn}}a,\end{gathered}$$
and for $m\ge1$ also with $\sin m\theta$. Here $m=0,1,2,\dots$ counts still diameters and $j_{mn}$ is the $n$-th positive zero of the Bessel function $J_m$. So $n$ counts still circles, the rim included. The pitches stand as $1:1.593:2.136:2.295:2.653:\dots$, not as whole numbers.
A blow gives a flat skin a speed $\psi$. In units $a=c=1$ mode $(m,n)$ then moves as $\sin(j_{mn}t)$ with the coefficient
$$\frac{1}{j_{mn}}\,\frac{\int\psi\,\varphi_{mn}\,dA}{\int\varphi_{mn}^2\,dA},$$
where $\varphi_{mn}$ is the shape above.`,
      idea: String.raw`Try $u=R(r)\cos m\theta\cos\omega t$. The angle must close after a full turn, so $m$ is whole. For $R$ Bessel's equation remains, and only $J_m$ stays finite in the centre. The still rim demands $J_m(\omega a/c)=0$. That these products can build up every start is used here and not proved; lesson 7.8 takes it up.

**A stick is not a point.** Let a push of total strength 1 be spread evenly over a disc of radius $b$. Each mode then gets the value of its shape at the centre of the disc, times $2J_1(jb)/(jb)$. This factor fades once the pattern is finer than the patch. The energy $\int\psi^2dA=1/(\pi b^2)$ is finite, and the modes add up to it. For a push at one point the factor stays 1. The energy of the modes with $j<K$ then grows like $K^2/(4\pi)$, without end: a sharper stick needs more energy for the same push.

**Coefficient or movement?** The largest $|J_m|$ is 1 for $m=0$ but only 0.582 for $m=1$ and 0.434 for $m=3$. So the mode with the largest coefficient need not move farthest.`,
      caption: String.raw`**Strike the drum:** drag the gold patch or use the slider, then let it move. One swing of the lowest tone is stretched to 4 seconds. At 0.75 the mode (3,1) has the largest coefficient, but (1,1) moves farthest. Strike the centre: every mode with a still diameter drops out. **A smaller and smaller stick:** keep more modes. The blue curve settles on the flat push, with ripples at its edges, and its energy on the green line. The red curve, for a point, never settles. Make the patch smaller and the green line rises. **A drum measured in 1866:** the orange points lie far above the ideal line. On the right each blue point starts at its grey one, the ideal drum, and should reach the orange line. Raise the load of the air to about 3.4: all nine misses shrink below 5%. Then try the rival, one common factor. Its best typical (rms) miss is 7.7%, at 1.46; its largest single miss never falls below 12.5% (at 1.39).`,
      scope: String.raw`The model has no air, no stiffness and no damping, and the skin moves little. The strike is a push of zero duration, straight down, that touches the skin once. The map shows modes with $j<40$; its colours are full at 2.2 times the farthest mode's movement, so the first bump exceeds them.
**The measurements.** Bourget drove one membrane with organ pipes and read the pitches as string lengths. The sand figures had the predicted form, but the pitches did not fit. The membrane's own tone drifted by about 8% during the series. It was probably of paper, which he preferred; the table does not say. It gives neither radius nor weight, so the fitted air load cannot be checked. Our air model (still air on both sides, a wide wall round the drum, unchanged shapes) has one number chosen to fit, 3.4. That does not prove the cause. Rayleigh wrote that *perhaps* the air disturbs most, and also named a rim that gives way and imperfect flexibility.
**Credit.** The dates 1761, 1762, 1764 and 1766 for Euler are those of a reading, a presentation, a volume and its printing. Rayleigh instead credits Poisson with the first successful treatment, for round membranes only of the symmetric modes. For kettledrums, whose pitch is counted from (1,1), see Music 3.8.`,
      viz: drumViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Spherical harmonics',
      deps: ['pde-5.1', 'ode-4.5'], see: ['qm-7.5', 'em-4.6', 'geog-1.8'], tags: ['spherical harmonics', 'eigenfunctions', 'orthogonality', 'topography'], credit: 'Legendre and Laplace, 1780s; Thomson & Tait use the name “spherical harmonics”',
      refs: ['Strauss §10.6 (syllabus guide; not read for this page)', 'Thomson & Tait 1883, Treatise on Natural Philosophy I.2, §781', 'Todhunter 1873, History of the Mathematical Theories of Attraction II, arts. 783, 1066', 'NOAA NCEI 2022, ETOPO 2022, 60 arc-second bedrock grid'],
      links: { heights: 'https://doi.org/10.25921/fd45-gt74', licence: 'https://www.ncei.noaa.gov/access/metadata/landing-page/bin/iso?id=gov.noaa.ngdc.mgg.dem:etopo_2022', thomsonTait: 'https://archive.org/details/b21987312', todhunter: 'https://archive.org/details/cu31924007369170' },
      statement: String.raw`A **spherical harmonic** of degree $l$ is a smooth function $Y$ on the unit sphere, not zero everywhere, with
$$-\Delta_SY=l(l+1)\,Y .$$
Here $\Delta_S$ is the Laplacian along the sphere, and $l=0,1,2,\dots$ No other eigenvalues occur. Degree $l$ has $2l+1$ independent harmonics. In colatitude $\theta$ and longitude $\varphi$ a basis is
$$\begin{gathered}P_l^m(\cos\theta)\cos m\varphi,\\ P_l^m(\cos\theta)\sin m\varphi,\end{gathered}$$
with $0\le m\le l$ (for $m=0$ only the first). Each has $l-m$ still circles of latitude and $2m$ still half-meridians. Harmonics of different degrees are always orthogonal:
$$\int_{S^2}Y\,Y'\,dA=0\qquad(l\ne l').$$
Within one degree this holds for the basis above, not for every pair. Every square-integrable $f$ on the sphere is the sum of its parts of degree $0,1,2,\dots$, in the mean-square sense.`,
      idea: String.raw`**Where they come from.** If $r^lY$ is harmonic in space (5.1), its radial part contributes $l(l+1)$ and the rest is $\Delta_SY$.

**Why whole degrees.** For any real degree there is a solution that is smooth at the north pole. Followed south, it grows without limit near the south pole, unless the degree is a whole number $l\ge m$. Then it is a polynomial in $\cos\theta$ times $\sin^m\theta$. The second mode follows it.

**Why orthogonal.** Integrate $Y\Delta_SY'-Y'\Delta_SY$ over the whole sphere. There is no edge, so the result is 0. It also equals $\left(l(l+1)-l'(l'+1)\right)\int YY'dA$, and the bracket is not zero. On a part of the sphere there is an edge, and the argument fails.

**Degree by degree.** Because the parts are orthogonal, their mean squares add up. The share of each degree does not change if the globe is turned; single coefficients do. That the sum reaches every $f$ is used here, not proved.`,
      caption: String.raw`**Build the Earth's relief:** raise $l$ from 0. Degree 1 finds the land side of the Earth, five degrees explain 63.5% of the variance. Move the cut to 33° N and watch Tibet: 0.8 km at $l=4$, 4.2 km at $l=16$. A cut series also invents hills and hollows. Move the cut to 89° S: with $l=4$ the pole lies far below sea level, with $l=8$ above it. Then show one degree alone, or the measured map. **Why the degree is whole:** move the first slider off a whole number and look from the south. The values listed near the pole pass every bound: with order 0 only slowly, like a logarithm. Set degree 1 and order 2: whole, yet too small. **Two harmonics multiplied:** under the map stand the sum over the orange places and the sum over the teal ones. Over the whole sphere they cancel. Now move the southern limit north: with equal orders the zero is lost. With different orders it stays.`,
      scope: String.raw`**Conventions.** Real harmonics scaled to mean square 1 over the sphere (“$4\pi$-normalised”, usual in geodesy), without the factor $(-1)^m$. Dividing by $\sqrt{4\pi}$ gives harmonics whose square integrates to 1. For $m>0$ a real pair and a complex pair differ by a factor $\sqrt2$. The complex $|Y|$ has no still meridians. Quantum Mechanics 7.5 shows that form, Electromagnetism 4.6 the addition theorem.
**The data.** Heights are ETOPO 2022 bedrock: the sea floor, and the ground *under* the ice. So the line of 0 m differs from the visible coast in Greenland and Antarctica. Coefficients were computed here from every 15th cell of the grid, with geodetic latitude used as if the Earth were a sphere. Another product, Earth2014, gives low-degree values within a few metres, apart from 9 m in the mean. The black curve and the measured map show means over cells of 2°; the variance is that of the finer samples. The sums stop at degree 36, where 8% of the variance is still missing. A bedrock height is not the shape of the Earth; for the geoid see Geography 1.8.
**Names.** Zonal, sectorial and tesseral harmonics are named after their still lines: only circles of latitude, only meridians, or both. Todhunter gives Legendre the honour of introducing these functions. He would call them after Legendre when they involve one variable and after Laplace when they involve two, as here.`,
      viz: sphereViz,
    },
    {
      num: '7.3', kind: 'Model', name: 'Vibrations and heat in a ball',
      deps: ['pde-7.2', 'pde-7.1'], see: ['geol-1.8', 'pde-4.1'], tags: ['heat equation', 'spherical Bessel functions', 'Biot number', 'inverse problem'], credit: 'Fourier, 1822; measured by Ayrton & Perry, 1878',
      refs: ['Strauss §10.3 (syllabus guide; not read for this page)', 'Fourier, The Analytical Theory of Heat, tr. Freeman 1878, arts. 283–295', 'Ayrton & Perry 1878, Phil. Mag. (5) 5, 241–267', 'Buffon 1774, Premier mémoire (edition of 1884, II, 271–281)'],
      links: { fourier: 'https://archive.org/details/analyticaltheory00fourrich', stones: 'https://archive.org/details/londonedinburgh551878lond', buffon: 'https://fr.wikisource.org/wiki/Œuvres_complètes_de_Buffon,_éd._Lanessan/Introduction_à_l’histoire_des_minéraux/Partie_expérimentale/Premier_mémoire' },
      statement: String.raw`In a ball of radius $R$ both problems use the shapes
$$j_l(kr)\,Y(\text{direction}),$$
with $Y$ a spherical harmonic of degree $l$ and $j_l$ the spherical Bessel function; $j_0(x)=\sin x/x$. The surface picks the $k$.
**Heat.** A uniform solid ball starts $V_0$ warmer than a bath of constant temperature. It loses heat at the rate $h$ per area and degree, and conducts with $K$; $\kappa$ is its diffusivity. Put $\mathrm{Bi}=hR/K$ (Biot number). Then
$$\begin{aligned}\frac u{V_0}&=\sum_{n\ge1}C_n\,j_0\!\left(\frac{\alpha_nr}R\right)\\ &\qquad\times e^{-\alpha_n^2\kappa t/R^2},\end{aligned}$$
$$\begin{gathered}1-\alpha_n\cot\alpha_n=\mathrm{Bi},\\ \tfrac12C_n=\frac{\sin\alpha_n-\alpha_n\cos\alpha_n}{\alpha_n-\sin\alpha_n\cos\alpha_n}.\end{gathered}$$
**Waves** of speed $c$, zero on the surface, have $\omega=c\,z_{ln}/R$ with $j_l(z_{ln})=0$, and $2l+1$ independent modes for each.`,
      idea: String.raw`For a round start put $w=ru$. The equation for $u$ becomes the one for a rod, $w_t=\kappa w_{rr}$, with $w=0$ in the centre. So sines appear, and $\sin(\alpha r/R)/r$ is $j_0$ up to a factor. The surface condition gives one root $\alpha_n$ in each interval from $(n-1)\pi$ to $n\pi$.

**Two ways to be slow.** If Bi is small, the inside evens out quickly and the surface is the bottleneck. Fourier found the simple law $e^{-3ht/(CDR)}$, with $CD$ the heat capacity per volume: the time grows with the diameter. If Bi is large, the inside is the bottleneck and the time grows with the *square* of the radius. Only then does the surface drop almost at once to the temperature of the bath. Buffon's hot iron balls, half an inch to five inches (old French) across, took 39 to 522 minutes to reach cellar temperature, close to proportional to the diameter.

**Backwards is harder.** Late readings give one decay rate well. Many pairs of $K$ and $h$ share it, so the readings must also fix how the start is remembered.`,
      caption: String.raw`**Cool a ball:** one term is a good clock late, but not early: at Biot number 200 it starts at nearly twice the true warmth. Add terms and it falls into line with the dots, which were worked out without any series. Lower the Biot number to 0.05: the ball stays almost evenly warm. **Two stone balls of 1878:** drag the gold point, or use the buttons. For the first ball the settings inside the green line form a closed patch. For the second they reach the right edge of the map: a larger $h$ fits as well. The authors' own constants miss its readings by about 1 to 1.7 °C. **Tones of a ball:** with the surface held at zero and $l=0$, the tones are 1, 2, 3 … times the lowest. Raise $l$, or make the wall rigid, and the simple ratios go.`,
      scope: String.raw`$K$ and $h$ are assumed not to change with temperature. The Biot number uses the conductivity of the *solid*; the Nusselt number uses that of the fluid. A start that is not round needs the higher $j_l$.
**First stone ball.** The authors warn that these were early readings, before they saw how important it is to keep the water constant. At 916 s they print an excess of 13.32 °C; their own logarithms give 14.29. We show the point and leave it out of the fit. **Second ball.** The water drifted from 19 to 16.4 °C, which the model follows. Before 1,050 s it is not in the table; the authors carried it back to 20.1 °C, and we use that. They knew that they were stretching Fourier's formula for a constant bath. They worked in calories, centimetres and seconds; we took 4.184 J per calorie and their heat capacity, 0.5738 cal per cm³ and degree. The green line, at 0.15 °C, is our choice.
**Buffon** judged by touch against an unheated ball, and the white-hot balls lost scale. He carried the rule on to the Earth. Do not: see Geology 1.8.
**Tones.** “Zero on the surface” suits the pressure in a liquid ball with nothing outside; “rigid” suits air in a hard hollow ball. A solid ball rings in other ways.`,
      viz: ballViz,
    },
    {
      num: '7.4', kind: 'Phenomenon', name: 'Nodal lines and Chladni patterns',
      deps: ['pde-7.1'], see: ['waves-2.6', 'music-3.10', 'solid-7.11'], tags: ['nodal lines', 'repeated eigenvalues', 'Chladni figures', 'free plate'], credit: 'Chladni, 1787 (plates); Pockels, 1891; Stern, 1924 (two regions)',
      refs: ['Strauss §10.4 (syllabus guide; not read for this page)', 'Rayleigh 1894, The Theory of Sound I, §§213–213a', 'Pockels 1891, Über die partielle Differentialgleichung Δu + k²u = 0, 77–79', 'Bérard & Helffer, Dirichlet eigenfunctions of the square membrane, arXiv 1402.6054', 'Stern 1924, thesis (not read; known from Bérard & Helffer)', 'Bourget 1866, p. 90', 'Chladni 1787 (not read)'],
      links: { pockels: 'https://archive.org/details/berdiepartiell02pockuoft', stern: 'https://arxiv.org/pdf/1402.6054', bourget: BOURGET, rayleigh: RAYLEIGH },
      statement: String.raw`A **nodal line** is where a mode stays at rest. Take a square membrane of side $\pi$ with its edge held still. For $m\ne n$ the products
$$\begin{aligned}A&=\sin mx\,\sin ny,\\ B&=\sin nx\,\sin my\end{aligned}$$
have the same eigenvalue $\lambda=m^2+n^2$. So every mixture
$$\cos\theta\,A+\sin\theta\,B$$
is again a mode with the same pitch, but its nodal lines depend on $\theta$. If $m$ and $n$ have no common factor, $(m-1)^2+(n-1)^2$ inner points are at rest for every $\theta$. Away from $0^\circ$ and $90^\circ$ the lines cross, or meet the edge in a new place, only at single angles; for $(1,4)$ the first is $15.225^\circ$. For $(1,2r)$ and $\theta=45^\circ$ there are $2r$ regions; at angles close enough to $45^\circ$ only **two** (Stern).
A **sand figure on a plate** is another problem. A free plate obeys
$$\Delta^2w=k^4w,$$
with free edges and a pitch proportional to $k^2$.`,
      idea: String.raw`**Why lines reconnect.** Two nodal lines can cross only where the mode *and* its slope vanish. Change $\theta$ a little and $\cos\theta\,A+\sin\theta\,B$ has a small value of one sign at the old crossing. That sign now flows through, and the four arms join in pairs. At a crossing of $k$ lines the angles between them are equal.

**Finding the angles.** The mode is zero where $g(x)/g(y)=-\tan\theta$, with $g(x)=\sin mx/\sin nx$. The shape of this set can change only where $g'(x)=0$ and $g'(y)=0$, the edges included. This gives a short list of exact angles. Between two of them the number of regions is constant.

**Membrane and plate.** On the membrane the edge is itself a nodal line. On the free plate the edge moves, in most low tones the most of all. One case joins them: a *simply supported* plate, resting on its edge, with the shape of a convex polygon. It has exactly the figures of the membrane with a fixed edge, but its pitch goes as $\lambda$ and not as $\sqrt\lambda$.`,
      caption: String.raw`**Mix two equal tones:** start at 44° for the pair (1, 4): two regions. Step to the special angle 45°: four regions and two crossings. One step of the slider farther the crossings have opened; the close-up shows the gap. Farther still, it follows the still line. Take the pair (1, 8): eight regions at 45°, but two at 44°. The bottom chart shows every angle. The gold points never move. **Sand on a membrane and on a plate:** with 0 shakes the sand is scattered at random over the whole surface. Raise the number to 500: the grains gather along the thin still lines. Then compare tone by tone. On the membrane the rim collects sand; the free plate throws it off there. Tones 4 and 5 are double on both: turn the mixing angle. The bars on the right show how the pitches rise.`,
      scope: String.raw`**Where the angle is not enough.** Some eigenvalues have more than two products, such as $65=1+64=16+49$, the tone of the pair (1, 8) here. The page mixes only two of its four products, so its chart does not cover every mode of that tone. If $m$ and $n$ have a common factor, whole lines can be at rest for every $\theta$.
**Computed here.** The special angles come from the rule above. The regions were counted on grids of $300^2$ and $500^2$ points, which agree. The picture alone could not decide: near 45° the gaps are smaller than a pixel. The free plate comes from the solver of Solid Mechanics 7.11 (Ritz's method, Poisson ratio 0.225); its pitches are 14.12, 20.39, 23.88, 35.98 … in units of $\sqrt{D/(\rho hL^4)}$, with stiffness $D$, thickness $h$, density $\rho$ and side $L$.
**The sand** follows our own simple rule: a grain hops in a random direction, farther where the surface moves more. Air currents, which can carry fine powder elsewhere, are left out. On a membrane a frame returns the grains.
**History.** Sand has been used on membranes too. Savart held that the figures change continuously with the pitch; Bourget denied it after his own experiments. Rayleigh objected that a skin driven by a pipe vibrates in a forced way: it can answer at any pitch, though between its own tones perhaps too weakly to notice. Elsas, Rayleigh reports, later confirmed Savart on that response. The mixing here is a third thing: a choice at one fixed pitch. Bérard and Helffer supply details missing in Stern's proofs. They find that Pockels drew the figures shown by Courant and Hilbert.`,
      viz: nodalViz,
    },
  ],
};
