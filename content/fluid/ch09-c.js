import { internalWaves, planetaryWaves, soundWaves } from './ch09c.viz.js';

const NPG = 'https://npg.copernicus.org/articles/18/193/2011/npg-18-193-2011.pdf';
const MADDEN = 'https://tellusjournal.org/articles/10.1111/j.1600-0870.2007.00257.x';

export default {
  collection: 'fluid', chapter: 9,
  items: [
    {
      num: '9.9', kind: 'Model', name: 'Internal waves and the buoyancy frequency',
      deps: ['fluid-2.2', 'fluid-2.8', 'fluid-2.4'], see: ['geo-6.5', 'fluid-9.4', 'geo-1.4'], tags: ['internal wave', 'stratification', 'dead water', 'lee wave'], credit: 'Ekman, 1904 (dead water); Väisälä, 1925, and Brunt, 1927 (buoyancy frequency); Queney, 1948, and Scorer, 1949 (flow over mountains)',
      refs: ['Kundu §8.8', 'Mercier, Vasseur & Dauxois 2011', 'Medjdoub, Jánosi & Vincze 2019', 'MIT 2.062J ch. 7', 'Durran 2015, Lee Waves and Mountain Waves', 'Hamilton, Dynamical Coupling of the Lower and Middle Atmosphere (history)'],
      links: { source: 'https://ocw.mit.edu/courses/2-062j-wave-propagation-spring-2017/2870676df2a0100adddd62ce6d852589_MIT2_062J_S17_Chap7.pdf', deadwater: NPG, towing: 'https://arxiv.org/pdf/1901.05931', drag: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7382212', leewaves: 'https://atmos.uw.edu/academics/classes/2017Q1/536/Lee_Waves_ACP2.pdf', trapped: 'https://arxiv.org/pdf/2204.05858', history: 'https://www.soest.hawaii.edu/~kph/HIST.paper.html' },
      statement: String.raw`In a calm incompressible fluid whose density $\rho$ falls with height $z$, a parcel moved up or down oscillates at the **buoyancy frequency**
$$N=\sqrt{-\frac g\rho\frac{d\rho}{dz}} .$$
Air cools as it expands, so there $\rho$ must be replaced by the density each layer would have at one common pressure (2.4). Waves inside the fluid have frequencies $\omega\le N$.
(a) On a sharp interface between densities $\rho_1<\rho_2$, with depths $h_1,h_2$, no wave outruns
$$c_0=\sqrt{\frac{g(\rho_2-\rho_1)h_1h_2}{\rho_1h_2+\rho_2h_1}} .$$
(b) Between a floor and a lid a distance $H$ apart, with constant $N$, only whole numbers $n$ of vertical half-waves fit:
$$\omega_n=\frac{Nk}{\sqrt{k^2+(n\pi/H)^2}} .$$
(c) Wind $U$ over a ridge makes standing waves. Those with $Uk<N$ climb; those with $Uk>N$ fade with height.`,
      idea: String.raw`Buoyancy is the only spring, and it pulls back at most at the rate $N$ (2.4). A disturbance that asks for more cannot travel. Air crossing ripples of wavenumber $k$ is lifted at the rate $Uk$, so this one comparison with $N$ decides whether a hill is felt far above. When $N$ drops with height, or the wind strengthens, a wave can climb in the lower layer and fade in the upper one. It is then trapped, and a train of it trails downwind. A boat on a thin fresh layer is caught by the same selection: only the wave with $c(k)=U$ stands still beside it. Its energy moves slower than its crests, so the train lies behind.`,
      caption: String.raw`**Dead water:** speed the boat up. The hidden wave behind it lengthens and grows, then vanishes when the boat passes the fastest wave. Thin the light layer or reduce the extra density and that limit drops. The purple band marks where towing tests found the largest waves. **Between floor and lid:** at $n=1$, 2 or 3 the lid stays flat; anywhere between, water would have to cross it. **Wind over a ridge:** widen the ridge and the ripples stop fading and climb, leaning into the wind. Raise $N$ aloft to equal $N$ below, 10.5, and the trapped train disappears. The title gives the scale at which the ripples are drawn, kept small enough that paths never cross.`,
      scope: String.raw`All three views are linear, without viscosity or rotation, in two dimensions; heights are stretched. A shaken cylinder’s four beams, the St Andrew’s cross, are in geo 6.5. **Boat:** a smooth hull about 12 cm long and 5 mm deep spans the tank; the default depths and densities are those of Mercier and colleagues. In three dimensions V-shaped waves remain above $c_0$. Linear theory lets the waves grow without limit at $c_0$, yet towed models made their largest near $0.8\,c_0$, for reasons still debated. With a constant pull instead of a constant speed, 21 mN gave about 15 cm/s and 18.8 mN only about 3.5 cm/s on average. **Lid:** $N=0.01$ rad/s and $H=100$ m are illustrative. **Ridge:** 300 m high, uniform wind, $N=0.0105$ rad/s below 3 km, weak friction added. Close to a wind at which a new trapped wave appears, linear theory gives ripples so steep that layers would fold; real air would break there. Real trapped waves can be much larger than linear theory says.`,
      viz: internalWaves,
    },
    {
      num: '9.10', kind: 'Phenomenon', name: 'Rossby waves and potential vorticity',
      deps: ['fluid-9.6', 'fluid-3.10'], see: ['geo-6.3', 'geo-6.4', 'geo-5.3'], tags: ['Rossby wave', 'potential vorticity', 'Rossby–Haurwitz wave', 'five-day wave'], credit: 'Hough, 1898; Rossby, 1939; Haurwitz, 1940',
      refs: ['Kundu §13.11', 'Kundu §13.13', 'Lynch, The Barotropic Vorticity Equation', 'Madden 2007', 'Schubert, Taft & Silvers 2009'],
      links: { source: 'https://maths.ucd.ie/~plynch/LECTURE-NOTES/NWP-2004/Sp04-BVE.pdf', observations: MADDEN, theory: 'https://tropical.colostate.edu/Publications/papers/Schubert_etal_2009a.pdf', stability: 'https://maths.ucd.ie/~plynch/Publications/RRHT.pdf' },
      statement: String.raw`In a thin, frictionless layer of uniform density and depth $H$ on a turning planet, each column keeps its **potential vorticity**
$$q=\frac{f+\zeta}{H},\qquad f=2\Omega\sin\varphi .$$
Here $\zeta$ is the column’s spin relative to the ground and $\varphi$ its latitude. If $H$ stays constant, $f+\zeta$ does too. The planet then carries waves $\psi=A\,P_n^m(\sin\varphi)\cos(m\lambda-\sigma t)$ with $1\le m\le n$ and
$$\sigma=-\frac{2\Omega m}{n(n+1)} .$$
The pattern turns **westward** at $2\Omega/(n(n+1))$, whatever $m$ is: $720^\circ/(n(n+1))$ a day. One such wave is an exact solution at any strength.`,
      idea: String.raw`A column carried toward the north pole gains planetary vorticity $f$, so it must lose spin of its own and turns clockwise. Carried south, it gains counterclockwise spin. The eddies made this way move the air on their western side so that the pattern rebuilds itself farther west. For a wave of one degree $n$, spin and flow are proportional, $\zeta=-n(n+1)\psi/a^2$ on a sphere of radius $a$. The flow therefore runs along its own lines of $\zeta$ and cannot distort them, which is why strength does not matter. Large patterns (small $n$) have little spin for their flow and must drift fast.`,
      caption: String.raw`**One wave:** the gold line joins air with one value of $f+\zeta$; the red column moves with the wind alone and never leaves it. At right its two shares swing in opposite directions and the sum stays flat. Raise $n$ and the drift slows; change $m$ and it does not. Add an eastward wind until the wave stands still, then moves east. The view follows the red column; drag the globe to look elsewhere. **Periods against observation:** start with $m=1$, $n-m=1$. The simple formula gives 3 days, observers see 5. Raise the equivalent depth to stiffen the surface and watch the blue points fall onto the grey ones.`,
      scope: String.raw`The first view assumes constant depth, one uniform layer and no friction. The strengths offered are far above real ones for small $n$, to make the motion visible. An exact solution need not last: the famous wave with $m=4$, $n=5$ breaks up after small disturbances. The second view lets the surface move, so $f+\zeta$ alone is no longer kept. It solves Laplace’s tidal equations for a layer at rest and matches published frequencies at depth 8.8 km; the lowest atmospheric mode behaves like a layer 8 to 10 km deep. Real winds add a further shift, taken from Kasahara’s calculation as tabulated by Madden. The observed periods are peaks in 40 years of reanalysis, which is partly a model product. For 16- and 25-day waves the theory with winds gives 18 and 28 days. Waves with $n=m$ are really mixed with gravity waves. Day-to-day weather is a mixture of many waves riding on strong winds; see geo 6.3 for the flat version.`,
      viz: planetaryWaves,
    },
    {
      num: '9.11', kind: 'Model', name: 'Sound waves',
      deps: ['fluid-2.8', 'fluid-1.5', 'thermo-1.17'], see: ['waves-1.11', 'fluid-9.12'], tags: ['sound', 'speed of sound', 'compressible flow', 'argon'], credit: 'Newton, Principia (speed at fixed temperature); Laplace, 1816 (heating included)',
      refs: ['Kundu §15.2', 'Laplace 1816, trans. Roberts', 'Moldover, Boyes, Meyer & Goodwin 1999', 'NIST Chemistry WebBook'],
      links: { source: 'https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/speed-of-sound-interactive/', argon: 'https://nvlpubs.nist.gov/nistpubs/jres/104/1/j41mol.pdf', laplace: 'https://personal.lse.ac.uk/ROBERT49/ebooks/philsciadventures/img/Laplace_VitesseEN.pdf', newton: 'https://www.17centurymaths.com/contents/newton/book2s8.pdf', gases: 'https://webbook.nist.gov/chemistry/fluid/', highpressure: 'https://trc.nist.gov/ThermoML/10.1021/acs.jced.6b00720.html' },
      statement: String.raw`Let a gas at rest, with pressure $p$ and density $\rho$, be disturbed slightly and so quickly that no heat flows. The pressure change $p'$ and the gas velocity $u$ obey
$$\rho\,u_t=-p'_x,\qquad p'_t=-\rho a^2u_x ,$$
so every pulse travels unchanged at
$$a=\sqrt{\Bigl(\frac{\partial p}{\partial\rho}\Bigr)_{\!s}} .$$
For an ideal gas of molar mass $M$ and ratio of heats $\gamma$,
$$a=\sqrt{\frac{\gamma p}{\rho}}=\sqrt{\frac{\gamma RT}{M}} .$$
It depends on the gas and its temperature $T$, not on its pressure. The gas itself moves only at $u=p'/(\rho a)$, far slower than $a$.`,
      idea: String.raw`Push one end of the tube. The first slice of gas is squeezed, its pressure rises, and it pushes the next slice. The speed is set by how hard the gas resists squeezing and how heavy it is. Doubling the pressure at fixed temperature doubles both, so nothing changes. Warming the gas at the same pressure leaves it just as stiff but thins it out: there is less mass to move, and the pulse runs faster. Newton in effect took $p\propto\rho$, the rule for slow squeezing at a fixed temperature, and found 979 feet per second against a quoted 1142. Laplace saw that a quick squeeze also heats the gas, which adds the factor $\sqrt\gamma$ (thermo 1.17).`,
      caption: String.raw`**A pulse in a tube:** the piston moves a hundredth of a millimetre (10 µm) and the pulse runs the length of the tube and echoes. The red bit of gas shifts by the same 10 µm and stops, until the echo pushes it back. Change the pressure: more gas, same speed. Change the temperature or the gas and the band tilts. Hold the temperature fixed and the pulse drops onto Newton’s purple line. **Measured in argon:** try each $\gamma$. Only 5/3 puts all six measurements on the line, and the right-hand scale then shrinks from metres to millimetres per second.`,
      scope: String.raw`Small, quick disturbances of an ideal gas, with pulses much longer than the distance between collisions. The tube is computed from Newton’s second law for 120 to 400 slices of gas; the speed is read from the result, not put in. No friction, no heat loss at the walls, and constant $\gamma$, which is only approximate for carbon dioxide. Large pulses steepen and run faster than $a$ (9.12); this one is too weak to show it. The argon points are measurements by NIST in a spherical resonator, extrapolated to zero pressure. In the same work pressure mattered little: from 100 to 500 kPa at 273.16 K the change was 0.05%. At 200 times atmospheric pressure the ideal law fails: dry air at 300 K was measured at 413 m/s, against 347 m/s from the formula.`,
      viz: soundWaves,
    },
  ],
};
