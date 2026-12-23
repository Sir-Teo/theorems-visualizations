import { steepenViz, boomViz, shockViz, nozzleViz } from './ch09d.viz.js';

const NACA = 'https://ntrs.nasa.gov/api/citations/19930091059/downloads/19930091059.pdf';
const SALAS = 'https://ntrs.nasa.gov/api/citations/20060047586/downloads/20060047586.pdf';

export default {
  collection: 'fluid', chapter: 9,
  items: [
    {
      num: '9.12', kind: 'Phenomenon', name: 'Nonlinear steepening and Burgers’ equation',
      deps: ['fluid-9.11', 'fluid-6.10', 'pde-8.3', 'pde-8.4'], see: ['fluid-9.14', 'fluid-9.6', 'waves-3.13'], tags: ['Burgers’ equation', 'shock wave', 'steepening', 'Cole–Hopf transformation'],
      credit: 'Stokes, 1848 (breaking time); Bateman, 1915, and Burgers, 1948 (equation); Hopf, 1950, and Cole, 1951 (exact solution)',
      refs: ['Kundu §15.7', 'Salas 2006', 'Tabak, The Burgers Equation', 'Talbot & Sherman 1959, Table I'],
      links: { history: SALAS, notes: 'https://math.nyu.edu/~tabak/PDEs/The_Burgers-Equation.pdf', lectures: 'https://people.math.osu.edu/tanveer.1/m6451/week11.new.pdf', sound: 'https://ueaeprints.uea.ac.uk/id/eprint/48448/1/2014WM_Schofield.pdf', measurements: 'https://ntrs.nasa.gov/api/citations/19980228372/downloads/19980228372.pdf', dates: 'https://en.wikipedia.org/wiki/Burgers%27_equation' },
      statement: String.raw`Seen while moving with the sound, a plane wave of finite strength obeys **Burgers’ equation**
$$u_t+u\,u_x=\nu\,u_{xx}.$$
Here $u$ is the extra signal speed and $\nu$ measures the losses. If $\nu=0$, each value of $u$ travels at its own speed. A smooth wave that falls somewhere in the direction of travel then breaks at
$$t_b=\frac1{\max(-\partial_xu)}\ \text{ at } t=0.$$
If $\nu>0$ the wave never breaks. Between speeds $u_1>u_2$ it settles into a steady shock moving at $c=\tfrac12(u_1+u_2)$. With $\Delta u=u_1-u_2$,
$$u=c-\tfrac12\Delta u\,\tanh\frac{\Delta u\,(x-ct)}{4\nu}.$$
Its thickness at the steepest slope is $8\nu/\Delta u$.`,
      idea: String.raw`In a sound wave the crests are hotter than the troughs, and the gas in them moves forward. Both effects make crests travel faster, at $a_0+\tfrac{\gamma+1}2u'$ where $u'$ is the speed of the gas. So $u=\tfrac{\gamma+1}2u'$, and $\nu$ is half the diffusivity of sound. Falling parts steepen until diffusion, which grows with the slope, holds them.

The substitution $u=-2\nu\,\phi_x/\phi$ of Cole and Hopf turns Burgers’ equation into the heat equation $\phi_t=\nu\phi_{xx}$, so it can be solved exactly. As $\nu\to0$ the solution becomes the folded curve with a vertical cut that leaves equal areas on both sides. The shock still destroys $(\Delta u)^3/12$ of $\int\tfrac12u^2dx$ per unit time, however small $\nu$ is.`,
      caption: String.raw`**A wave steepens:** the red curve ignores viscosity and folds over; the blue one is the exact solution. The green cut always leaves two equal purple areas. Raise the viscosity until no shock forms. **Two speeds meet:** faster gas on the left gives a shock. Reverse the speeds and the paths spread into a fan instead. **Real shocks in argon:** compare measured thicknesses with the formula; no constant was adjusted.`,
      scope: String.raw`One plane wave travelling one way, weak compared with the sound speed, with small losses. In the first two views all quantities are dimensionless. Ordinary sound hardly steepens: without losses a 1 kHz tone in air breaks after about 230 m at 120 dB, but after 2.3 m at 160 dB (our calculation).

The argon theory uses $\nu$ from the gas properties, Prandtl number 2/3 and the hard-sphere mean free path. That comparison is our calculation. The measurements come from a low-density wind tunnel, with 5% error bars. They agree within about 1% at Mach 1.34 and 1.45, but at Mach 1.71 the theory is 10% too thin. For strong shocks this profile is wrong.`,
      viz: steepenViz,
    },
    {
      num: '9.13', kind: 'Phenomenon', name: 'Mach cone and sonic boom',
      deps: ['fluid-9.11', 'waves-1.15', 'fluid-9.12'], see: ['aero-1.6', 'fluid-9.4', 'fluid-9.14'], tags: ['Mach cone', 'sonic boom', 'N-wave', 'refraction'],
      credit: 'Mach & Salcher, 1887 (photographs of bullets); Landau and Whitham (the far N-wave)',
      refs: ['Kundu §15.8', 'Maglieri & Plotkin 1991', 'NASA fact sheet FS-2003-11-016', 'Carlson 1978', 'Cliatt et al. 2016'],
      links: { cone: 'https://www.grc.nasa.gov/www/k-12/airplane/machang.html', review: 'https://ntrs.nasa.gov/api/citations/19920001390/downloads/19920001390.pdf', aircraft: 'https://www.nasa.gov/centers/dryden/pdf/120274main_FS-016-DFRC.pdf', prediction: 'https://ntrs.nasa.gov/api/citations/19780012135/downloads/19780012135.pdf', cutoff: 'https://ntrs.nasa.gov/api/citations/20160003115/downloads/20160003115.pdf', history: 'https://en.wikipedia.org/wiki/Ernst_Mach' },
      statement: String.raw`An aircraft in level flight at Mach number $M=v/a>1$ stays ahead of all its sound. The sound fills a cone with half-angle
$$\sin\mu=\frac1M .$$
For $M<1$ there is no cone. In uniform air, with the aircraft at height $h$, the cone meets the ground in a hyperbola. A listener under the track hears the **boom** later than the aircraft passes overhead, by
$$\Delta t=\frac ha\sqrt{1-\frac1{M^2}} .$$
Far away the pressure takes the shape of the letter N: a jump up, a steady fall, a second jump. Its peak decays as $r^{-3/4}$ and its length grows as $r^{1/4}$. In still air that is warmer below, the boom reaches the ground only if
$$M>\frac{a_{\text{ground}}}{a_{\text{aircraft}}}.$$`,
      idea: String.raw`Every circle of sound touches the cone, which waves 1.15 derives. The cone travels with the aircraft, so the boom is not a single event when the “sound barrier” is broken. It sweeps along the ground for the whole supersonic flight, and each listener under a steady flight hears it once.

The aircraft sends out a ragged set of pressure changes. By 9.12 strong parts run faster, so shocks form and merge until one is left at the front and one at the rear. The losses in these shocks make the peak fall faster than the $r^{-1/2}$ of ordinary sound. Lastly, sound is faster in the warm air near the ground, so its paths bend upward. Those sent far to the side turn back before they land, which gives the strip an edge.`,
      caption: String.raw`**The cone sweeps by:** watch the red front pass the listener well after the aircraft. Lower the Mach number below 1 and the cone goes. **Shape of the bang:** increase the distance: steep parts turn into shocks, which merge until two strong ones are left. Switch off the speed difference and the shape stays ragged. The two sounds are ideal N-waves with the length of a small fighter’s boom and of a large bomber’s. **Who hears it:** compare computed strips with measured ones, then remove the temperature change with height.`,
      scope: String.raw`The first view uses straight paths and the sound speed at the aircraft’s height. Real shocks near an aircraft are stronger than sound, so they stand at a steeper angle than $\mu$. In the second view the aircraft’s signature and strength are invented; the merging and the power laws are computed.

In the last view paths are traced through the standard atmosphere without wind, down to ground at sea level. The seven measured widths were read by eye from a printed chart, to about ±2 nautical miles; they are averages over flights. Computed widths agree within 15%. Real edges are gradual, and wind moves them. Turns and dives can focus the boom. The aircraft pressures are typical values from a NASA fact sheet.`,
      viz: boomViz,
    },
    {
      num: '9.14', kind: 'Theorem', name: 'Rankine–Hugoniot shock conditions',
      deps: ['fluid-9.13', 'fluid-2.12', 'pde-8.6'], see: ['fluid-9.7', 'aero-4.5', 'fluid-9.12'], tags: ['shock wave', 'Rankine–Hugoniot', 'entropy', 'conservation laws'],
      credit: 'Rankine, 1870; Hugoniot, 1887',
      refs: ['Kundu §15.4', 'NACA Report 1135 (1953), eqs. 84–114', 'Salas 2006'],
      links: { tables: NACA, equations: 'https://www.grc.nasa.gov/www/k-12/airplane/normal.html', history: SALAS },
      statement: String.raw`Let gas flow steadily through a normal shock without heat supply. Measure speeds **relative to the shock**. With density $\rho$, pressure $p$, speed $u$ and enthalpy $h$ per kilogram, ahead (1) and behind (2):
$$\begin{aligned}\rho_1u_1&=\rho_2u_2,\\ p_1+\rho_1u_1^2&=p_2+\rho_2u_2^2,\\ h_1+\tfrac12u_1^2&=h_2+\tfrac12u_2^2.\end{aligned}$$
For a perfect gas with constant $\gamma$ and Mach number $M_1$ ahead,
$$\frac{p_2}{p_1}=1+\frac{2\gamma}{\gamma+1}(M_1^2-1),$$
$$\frac{\rho_2}{\rho_1}=\frac{(\gamma+1)M_1^2}{(\gamma-1)M_1^2+2}<\frac{\gamma+1}{\gamma-1}.$$
Entropy may not fall, so a shock needs $M_1>1$. Then $M_2<1$.`,
      idea: String.raw`Nothing can pile up inside a thin steady shock, so mass, momentum and energy must leave as fast as they enter. That gives three equations for the three unknowns behind it. The equations do not mention viscosity, although viscosity and heat conduction do the work inside.

Pressure and temperature can grow without limit, but density cannot: the heating resists compression. For air the limit is 6, for argon 4. The equations also allow a jump from slow to fast flow, an expansion shock. It would lower the entropy, so it never occurs. For weak shocks the entropy rise is only of third order,
$$\frac{\Delta s}R\approx\frac{\gamma+1}{12\gamma^2}\Bigl(\frac{p_2-p_1}{p_1}\Bigr)^3,$$
which is why weak shocks behave almost like sound.`,
      caption: String.raw`**Through the shock:** each pair of bars has equal height although its parts change. Guess the density yourself: only the right value balances the energy. Stand in the still gas to see the shock run into it. **Strength and entropy:** raise the Mach number and the purple curve levels off. Go below 1 and the entropy turns negative. **Pressure and volume:** the shock always ends above the green curve, and the gap closes quickly as the shock weakens.`,
      scope: String.raw`A plane, steady shock in a perfect gas with constant $\gamma$, uniform on both sides. Moving shocks obey the same laws at each instant in their own frame; total temperature is unchanged only there. For an oblique shock they hold for the velocity component across it. In very hot air molecules vibrate and break up, so $\gamma$ is not constant and 6 is not the true limit. The purple curve is a set of possible end states, not a path that the gas follows. Dot motion is schematic; density, speed and colour follow the equations. The Hugoniot energy law $e_2-e_1=\tfrac12(p_1+p_2)(1/\rho_1-1/\rho_2)$ holds for any substance.`,
      viz: shockViz,
    },
    {
      num: '9.15', kind: 'Phenomenon', name: 'Choked flow in a de Laval nozzle',
      deps: ['fluid-9.11', 'fluid-2.9', 'fluid-9.14'], see: ['fluid-9.7', 'aero-4.5'], tags: ['nozzle', 'choked flow', 'supersonic flow', 'back pressure'],
      credit: 'Gustaf de Laval, 1888 (steam turbine); Ernst Körting may have used such a nozzle by 1878',
      refs: ['Kundu §15.3', 'Kundu §15.5', 'NACA Report 1135 (1953), eq. 80', 'Wassgren, notes §13.18', 'Bogar, Sajben & Kroutil 1983', 'Hunter 1998'],
      links: { theory: 'https://www.grc.nasa.gov/www/k-12/airplane/astar.html', regimes: 'https://engineering.purdue.edu/~wassgren/teaching/ME30800/NotesAndReading/CompressibleFlow_ConvergingDivergingNozzles_Reading.pdf', check: 'https://www.grc.nasa.gov/www/wind/valid/cdv/cdv.html', measurements: 'https://www.grc.nasa.gov/www/wind/valid/transdif/transdif.html', separation: 'https://ntrs.nasa.gov/api/citations/20040090513/downloads/20040090513.pdf', history: 'https://en.wikipedia.org/wiki/De_Laval_nozzle' },
      statement: String.raw`Let gas flow steadily and without losses from a reservoir through a duct of slowly varying area $A$. Its speed $V$ and Mach number $M$ satisfy
$$(1-M^2)\,\frac{dV}V=-\frac{dA}A .$$
So smooth flow can pass $M=1$ only at a throat, where $A$ is smallest. Beyond it a widening duct speeds the gas up if it is supersonic and slows it if it is not. When $M=1$ at the throat, of area $A^*$, the nozzle is **choked**. Its mass flow is then the largest possible,
$$\dot m=\frac{A^*p_0}{\sqrt{RT_0}}\sqrt\gamma\Bigl(\frac2{\gamma+1}\Bigr)^{\frac{\gamma+1}{2(\gamma-1)}},$$
with $p_0,T_0$ the reservoir pressure and temperature. Lowering the pressure outside no longer changes it.`,
      idea: String.raw`Mass flow per unit area is speed times density. Making the gas faster also makes it thinner: 1% more speed costs $M^2$% of density. Below Mach 1 the stream needs less room as it speeds up, above Mach 1 it needs more. The product is largest at Mach 1, so the throat sets the flow. News of a lower outside pressure travels upstream at the speed of sound and cannot pass a throat where the gas already moves that fast.

After choking, the widening part must still meet the outside pressure. It does so with a normal shock (9.14), which moves outward as the pressure falls. Later the adjustment happens outside, first by oblique shocks and finally by expansion waves.`,
      caption: String.raw`**Lower the outside pressure:** drag the slider from 1 to 0 and meet every regime. The mass flow rises, then stops rising, long before the outside pressure reaches zero. **Why the throat:** speed the gas up and see how much room it needs. **A real duct:** upstream of the shock the measured pressures follow the model and are the same in both runs, which is choking seen in data. But the model puts the shock too far downstream. Place it by hand and see what the exit pressure then would be.`,
      scope: String.raw`One-dimensional steady flow of a perfect gas with $\gamma=1.4$ and no friction; the shock is normal and infinitely thin. “Choked” does not mean blocked: the flow still grows in proportion to $p_0$. Choking starts at an outside pressure that depends on the exit area (0.881 $p_0$ for area ratio 1.5). The throat pressure is then 0.528 $p_0$. Outside the nozzle only the first waves of a flat jet are drawn, up to where they meet; near the exit-shock limit the real pattern is more complex.

Real nozzles separate from the wall when the pressure rises steeply. In the diffuser test the shock stood near 1.35 and 2.1 throat heights, where the model needs 2.52 and 3.88. In Hunter’s nozzle a separation shock stayed inside up to a pressure ratio $p_0/p$ of 5.4, although the model expels it at 1.81.`,
      viz: nozzleViz,
    },
  ],
};
