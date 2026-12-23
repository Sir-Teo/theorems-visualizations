import { poincareViz, kelvinViz, rossbyViz, packetViz, internalViz, tideViz, tsunamiViz } from './ch06.viz.js';

const OCW = 'https://ocw.mit.edu/courses/12-802-wave-motion-in-the-ocean-and-the-atmosphere-spring-2008/';
const HENDERSHOTT = 'https://ocw.mit.edu/ans7870/textbooks/Wunsch/Edited/Chapter10.pdf';
const ATLAS = 'https://ceoas.oregonstate.edu/rossby_radius';

export default {
  collection: 'geo', chapter: 6,
  title: 'Waves in rotating, stratified fluids',
  summary: String.raw`Rotation and stratification support a zoo of waves. Gravity waves feel rotation as Poincaré waves; boundaries and the equator trap Kelvin waves; and the β effect gives Rossby waves, whose crests always move west relative to the flow and which shape the weather of mid-latitudes. Internal waves ride on stratification, and tides and tsunamis are shallow-water waves on planetary scales.`,
  items: [
    {
      num: '6.1', kind: 'Model', name: 'Poincaré waves (inertia–gravity waves)',
      deps: ['geo-3.7'], tags: ['Poincaré wave', 'inertia–gravity wave', 'dispersion', 'shallow water'],
      refs: ['Vallis', 'MIT 12.802 Lecture 12', 'Vallis, ECMM719 lecture notes §2.5'], links: { source: OCW + 'b480aaaa3a6dff999df6d5007b5b73f6_MIT12_802S08_lec12.pdf', notes: 'https://empslocal.ex.ac.uk/people/staff/gv219/ecmm719/lecnotes18w.pdf' },
      statement: String.raw`Small disturbances of a fluid layer of depth $H$ on an $f$-plane obey
$$\begin{aligned}u_t-fv&=-g\eta_x,\\ v_t+fu&=-g\eta_y,\\ \eta_t+H(u_x+v_y)&=0.\end{aligned}$$
Waves $e^{i(kx+ly-\omega t)}$ with $K^2=k^2+l^2$ need either $\omega=0$, the steady geostrophic flow, or
$$\omega^2=f^2+gHK^2.$$
These are **Poincaré waves**. None has a frequency below $|f|$. Crests move faster than $\sqrt{gH}$ and energy moves slower, with
$$c_p\,c_g=gH.$$
At a fixed place the current turns through an ellipse, anticyclonically (clockwise in the Northern Hemisphere), with long axis along the wavevector and axis ratio $\omega/|f|$.`,
      idea: String.raw`Gravity restores the surface and the Coriolis force restores the current; their squared frequencies add. The deformation radius $L_d=\sqrt{gH}/|f|$ of 3.7 decides which wins. When $KL_d\ll1$ the slope is too gentle to matter and the water circles almost freely at the inertial frequency. When $KL_d\gg1$ the wave is over before the Earth has turned much, and it is an ordinary shallow-water wave. The third root, $\omega=0$, carries all the potential vorticity, so it is what remains when the waves have left. That is geostrophic adjustment seen as a sum of waves.`,
      caption: String.raw`**One wave:** lengthen the wavelength and watch the gold dot slide down to the edge of the forbidden band while the current’s ellipse opens into a circle. Switch hemisphere to reverse its turning. **Release a hump:** each cosine in the hump keeps its share $1/(1+K^2L_d^2)$ and radiates the rest. Narrow humps vanish; wide ones stay. Turn rotation off and nothing stays.`,
      scope: String.raw`Linear, inviscid waves much longer than the depth, on a plane with constant $f$; near the equator the $\beta$ effect replaces this picture (6.2). Everything drawn is an exact solution of the equations above. For a stratified ocean each vertical mode obeys the same equations with its own, much smaller, equivalent depth. Kinetic and potential energy are not equal: their ratio is $(\omega^2+f^2)/(\omega^2-f^2)$.`,
      viz: poincareViz,
    },
    {
      num: '6.2', kind: 'Model', name: 'Kelvin waves: coastal and equatorial',
      deps: ['geo-6.1', 'geo-2.4'], tags: ['Kelvin wave', 'equatorial waves', 'El Niño', 'boundary-trapped wave'], credit: 'William Thomson (Lord Kelvin), 1879 (coast); Matsuno, 1966 (equator)',
      refs: ['Vallis', 'MIT 12.802 Lecture 13', 'Matsuno 1966', 'Kessler, McPhaden & Weickmann 1995'],
      links: { source: OCW + '8fa4bc2f93e1f919f11ff1dbc5ed2522_MIT12_802S08_lec13.pdf', matsuno: 'https://www.jstage.jst.go.jp/article/jmsj1965/44/1/44_1_25/_article', buoys: 'https://www.pmel.noaa.gov/pubs/outstand/kess1565/abstract.shtml', atlas: ATLAS },
      statement: String.raw`Let water fill $y>0$ beside a straight coast at $y=0$, with $f>0$ and $c=\sqrt{gH}$. There is a wave with no flow toward the coast,
$$\begin{gathered}\eta=F(x-ct)\,e^{-y/L_d},\qquad L_d=\frac c{|f|},\\ u=\frac gc\,\eta,\qquad v=0.\end{gathered}$$
Any shape $F$ travels unchanged at speed $c$, with the coast on its **right** in the Northern Hemisphere and on its left in the Southern.
On the equatorial $\beta$-plane, $f=\beta y$, the matching wave is
$$\eta=F(x-ct)\,e^{-\beta y^2/2c},\quad v=0,$$
and it travels only **eastward**.`,
      idea: String.raw`With $v=0$ the along-shore balance is that of a plain long wave, so any shape moves at $\pm c$. Across the shore the Coriolis force on $u$ must be balanced by a surface slope, $fu=-g\eta_y$. That makes the height exponential in $y$, and only one direction of travel makes it decay offshore; the other grows without bound and is rejected. At the equator $f$ changes sign, so each hemisphere acts as the other’s wall and both demand eastward travel. Rotation traps the wave but does not change its speed, so unlike Poincaré waves (6.1) it has no lowest frequency.`,
      caption: String.raw`**Along a coast:** change hemisphere, then flip “try it the other way” to see the rejected solution grow offshore. **Across the Pacific:** a bump on the thermocline runs from New Guinea toward South America; compare it with the purple line of pulses tracked by moored buoys. **All equatorial waves:** pick a branch and a wavenumber to see its currents. The Kelvin and mixed waves bridge the gap between slow Rossby and fast gravity waves.`,
      scope: String.raw`Linear, inviscid, long waves; a straight coast, or an equatorial $\beta$-plane at rest. The speed $c$ belongs to one vertical mode: about 200 m/s for the whole depth of the ocean, 2 to 3 m/s for its first internal mode. The default 2.74 m/s is the median within 1° of the equator, 150°E to 90°W, in the Oregon State atlas. Kessler and colleagues measured 2.4 m/s for real pulses, which are forced by winds and ride on currents. In the branch view lengths are in units of $\sqrt{c/\beta}$ and times in $1/\sqrt{\beta c}$; Matsuno’s root $\omega=-ck$ for $n=0$ is left out because its fields grow away from the equator.`,
      viz: kelvinViz,
    },
    {
      num: '6.3', kind: 'Model', name: 'Rossby waves',
      deps: ['geo-5.3', 'geo-2.4', 'fluid-9.10'], tags: ['Rossby wave', 'beta effect', 'potential vorticity', 'jet stream'], credit: 'Rossby and collaborators, 1939; planetary-scale forms by Hough, 1897–98',
      refs: ['Vallis', 'LaCasce, GEO4901 notes §§3.5, 4.5', 'Rhines 2002, Rossby Waves', 'Riboldi et al. 2021 (preprint)'],
      links: { source: 'https://www.uio.no/studier/emner/matnat/geofag/GEO4901/h24/geo4901a.pdf', rhines: 'https://www.gfdl.noaa.gov/wp-content/uploads/files/user_files/io/rhines.pdf', observations: 'https://wcd.copernicus.org/preprints/wcd-2021-59/wcd-2021-59.pdf', atlas: ATLAS },
      statement: String.raw`On a $\beta$-plane with uniform eastward flow $U$ and no divergence, small disturbances conserve absolute vorticity:
$$(\partial_t+U\partial_x)\nabla^2\psi+\beta\psi_x=0.$$
Waves $e^{i(kx+ly-\omega t)}$ then satisfy
$$\begin{aligned}\omega&=Uk-\frac{\beta k}{k^2+l^2},\\ c_x&=U-\frac{\beta}{k^2+l^2}.\end{aligned}$$
Crests always move **westward relative to the flow**, in both hemispheres, and longest waves go fastest. In a layer at rest that can also stretch, $k^2+l^2$ becomes $k^2+l^2+1/L_d^2$, and long waves approach the speed $-\beta L_d^2$. In a westerly wind the waves with $k^2+l^2=\beta/U$ stand still.`,
      idea: String.raw`Push part of a latitude circle northward. Its planetary vorticity $f$ rises, so by 5.3 it must spin clockwise relative to the Earth; a part pushed south spins counterclockwise. Between a northern crest and a southern trough these spins drive water north on the crest’s western side and south on its eastern side. The crest therefore re-forms farther west. The restoring effect is the gradient $\beta$, which is positive everywhere, so the direction is the same in both hemispheres even though the sense called “cyclonic” is not.`,
      caption: String.raw`The gold line is fluid that started on one latitude. Follow the red column: its rise in planetary vorticity (grey bar) is cancelled at every moment by its spin and, in the ocean, by stretching. **Westerly wind:** lengthen the wave until it stops, then turns back west. **Ocean at rest:** move toward the equator and watch the crossing time of the Pacific fall from decades to a year or so.`,
      scope: String.raw`Linear waves on a mid-latitude $\beta$-plane; sizes of the displacements are illustrative. The wind view is barotropic with no stretching. The ocean view uses the first internal mode at rest, with $L_d=c/f$ from Pacific medians of the Oregon State atlas. Two warnings about observations: most atmospheric Rossby waves move **east** over the ground, because the wind outruns them (about 4 to 7 m/s on average, by season); and beyond the tropics sea-level signals move up to two or three times faster than this simple ocean theory, partly because of mean currents and nonlinear eddies.`,
      viz: rossbyViz,
    },
    {
      num: '6.4', kind: 'Phenomenon', name: 'Westward phase and eastward energy of short Rossby waves',
      deps: ['geo-6.3', 'waves-3.4'], tags: ['Rossby wave', 'group velocity', 'wave packet', 'western boundary'],
      refs: ['Vallis', 'LaCasce, GEO4901 notes §3.5', 'Hendershott, ch. 10, Figs. 10.2 and 10.5', 'Rhines 2002'],
      links: { source: 'https://www.uio.no/studier/emner/matnat/geofag/GEO4901/h24/geo4901a.pdf', hendershott: HENDERSHOTT, floats: 'https://ocw.mit.edu/courses/12-808-introduction-to-observational-physical-oceanography-fall-2004/413130c013921f40409f56fc6a144c15_course_notes_16n.pdf' },
      statement: String.raw`For Rossby waves in an ocean at rest, $\omega=-\beta k/(k^2+l^2+L_d^{-2})$, the crests always move west but the east–west group velocity is
$$c_{gx}=\beta\,\frac{k^2-l^2-L_d^{-2}}{(k^2+l^2+L_d^{-2})^2}.$$
Long waves, $k^2<l^2+L_d^{-2}$, carry energy **west**. Short waves, $k^2>l^2+L_d^{-2}$, carry it **east**, against their own crests. For $l=0$ the fastest eastward energy, at $k^2=3L_d^{-2}$, has only one eighth of the long-wave speed $\beta L_d^2$. No wave exists above the frequency $\beta L_d/2$.`,
      idea: String.raw`Group velocity is the slope of the dispersion curve (waves 3.4), while phase speed is the slope of the line from the origin. The curve rises to a maximum at $|k|L_d=1$ and then falls, so beyond it the two slopes have opposite signs. All waves of one frequency lie on a circle in the wavenumber plane, and energy moves from the tip of the wavevector toward the circle’s centre. A western coast keeps the frequency, and the wavenumber along the coast, so it must turn an arriving long wave into the short wave on the other side of the circle.`,
      caption: String.raw`**Open ocean:** the dashed purple line follows a crest, the gold line the energy. Raise the wavenumber through 1 and the gold line swings from west to east while the purple never does. **Western boundary:** a fast long packet arrives and a slow, short one leaves, its crests still running toward the wall. **Any direction:** walk round the circle and check that the gold arrow always aims at its centre.`,
      scope: String.raw`Linear, inviscid waves on a mid-latitude $\beta$-plane without mean flow, $l=0$ in the first two views. Packets are exact sums of plane waves; the wall requires $\psi=0$. A mean flow $U$ adds to both velocities. The effect has been seen: floats near 31°N, 70°W recorded waves about 340 km long with a 61-day period, crests moving to the west-northwest and energy eastward. In real oceans friction and mean currents near the western boundary change what is reflected.`,
      viz: packetViz,
    },
    {
      num: '6.5', kind: 'Model', name: 'Internal gravity waves',
      deps: ['geo-1.4', 'fluid-9.9'], tags: ['internal wave', 'stratification', 'St Andrew’s cross', 'internal tide'], credit: 'Görtler, 1943; Mowbray & Rarity, 1967 (experiments); Hurley & Keady, 1997 (viscous beam)',
      refs: ['Vallis', 'MIT 12.802 Lecture 6', 'MIT 2.062J ch. 7', 'Gostiaux & Dauxois 2007, Eq. 2', 'King et al. 2012'],
      links: { source: OCW + '6676514b394889b76df5d97d571e8eb2_MIT12_802S08_lec06.pdf', cross: 'https://ocw.mit.edu/courses/2-062j-wave-propagation-spring-2017/2870676df2a0100adddd62ce6d852589_MIT2_062J_S17_Chap7.pdf', beam: 'https://arxiv.org/pdf/physics/0701083', tides: 'https://ins.sjtu.edu.cn/people/hpzhang/papers/king-JGR-2012-turning-depth.pdf' },
      statement: String.raw`In a fluid with constant buoyancy frequency $N$, small Boussinesq motions obey $\partial_{tt}\nabla^2w+N^2\nabla_h^2w=0$. A plane wave whose wavevector makes angle $\vartheta$ with the **horizontal** has
$$\omega=N\cos\vartheta .$$
Frequency fixes the direction of the wave, not its length. Energy travels at right angles to the wavevector, so a source shaking at $\omega<N$ sends it out in beams inclined at $\arcsin(\omega/N)$ to the horizontal. In two dimensions these form a **St Andrew’s cross**. When energy goes up, crests go down. For $\omega>N$ there are no waves.`,
      idea: String.raw`Fluid in such a wave slides along the crests. Tilting that path away from the vertical weakens the pull of buoyancy, which is why the frequency falls below $N$ (1.4). Because $\omega$ does not depend on wavelength, its gradient in wavenumber space points straight across the wavevector, and that gradient is the group velocity. Waves of every length then travel the same way, so a small source gives narrow beams rather than rings. Viscosity removes the short waves first and widens the beams.`,
      caption: String.raw`**Laboratory tank:** raise the shaking frequency toward $N$ and the cross closes up toward the vertical; pass $N$ and it disappears. Watch the crests slide across each beam while the energy runs along it. A large cylinder gives beams with two bright edges; more viscosity merges them. **Tide in the ocean:** the same rule, with the Earth’s rotation included, bends a tidal beam as $N$ changes with depth. Move poleward past 74.5° and it can no longer travel.`,
      scope: String.raw`Tank: two-dimensional, linear, constant $N$, no rotation, no density diffusion, unbounded fluid. The velocity is the approximate viscous solution of Hurley and Keady for weak viscosity; without viscosity the sum of the four beams meets the moving cylinder exactly. Density layers are drawn with exaggerated displacement. Experiments agree closely with this theory, though measured beams are somewhat wider. With rotation, $\tan^2(\text{slope})=(\omega^2-f^2)/(N^2-\omega^2)$, so beams need $|f|<\omega<N$. The ocean view traces rays through an illustrative $N(z)$, not a measured one, and says nothing about beam width.`,
      viz: internalViz,
    },
    {
      num: '6.6', kind: 'Phenomenon', name: 'Ocean tides and amphidromic points',
      deps: ['mech-9.3', 'geo-6.2'], tags: ['tides', 'amphidromic point', 'North Sea', 'Kelvin wave'], credit: 'Taylor, 1920–22 (reflection in a rotating gulf)',
      refs: ['Vallis', 'Hendershott, ch. 10', 'Roos et al. 2011', 'Hart-Davis, Dettmering & Seitz 2025 (TICON-4)', 'Jänicke et al. 2021'],
      links: { source: HENDERSHOTT, data: 'https://www.seanoe.org/data/00980/109129/', northsea: 'https://link.springer.com/content/pdf/10.1007/s10236-011-0456-x.pdf', map: 'https://nora.nerc.ac.uk/id/eprint/529401/1/2020JC016456.pdf' },
      statement: String.raw`A tide entering a gulf travels in as a Kelvin wave along one coast and returns along the other. Where two equal waves meet, the range vanishes at isolated **amphidromic points** on the centre line, half a wavelength apart:
$$\Delta x=\frac{\pi}{k}=\frac{\pi\sqrt{gH}}{\omega}.$$
High water turns round each point once per tidal period, counterclockwise in the Northern Hemisphere for this mechanism. If the returning wave is weaker by a factor $\alpha$, the points move by $\tfrac12L_d\ln(1/\alpha)$ away from the coast that the incoming tide follows. Without rotation they widen into lines of zero range.`,
      idea: String.raw`Each Kelvin wave (6.2) is highest at the coast on its right. On the centre line two equal waves cancel at some places, just as in a standing wave; off the centre line one of them is larger, so cancellation cannot be complete. The surviving difference is what turns round the point. Near the closed end Kelvin waves alone would push water through the wall, so trapped Poincaré waves appear there and delay the reflection. The equilibrium tide of mech 9.3 has a range of only about 15 cm here, against more than 4 m at Immingham. A shallow sea like the North Sea is driven through its open edges by the Atlantic instead.`,
      caption: String.raw`**A rotating gulf:** the thin lines join places with high water at the same hour. Bring latitude to 0 and each gold point opens into a line; go south and the turning reverses. Add friction and the points leave the centre line. **North Sea gauges:** each clock hand shows when M2, the main lunar tide, is high at a real gauge: straight up is the moment the mean Moon crosses the Greenwich meridian, and one hour on the clock is a lunar hour of 62 minutes. Each circle shows the size. Follow high water down the British coast and up the continental one.`,
      scope: String.raw`Gulf: one frequency (M2, 12.42 h), uniform depth, straight walls, linear friction and no direct pull of the Moon; the closed end uses 14 Poincaré modes and reproduces Taylor’s 42° reflection lag. The Moon’s direct pull is left out on purpose: North Sea models without it still match the gauges. Gauge constants are TICON-4 values (CC BY 4.0, rounded); records at Sheerness, List, Hvide Sande, Thyborøn and Vlissingen carry quality flags. Amphidrome positions are read from published maps. Counterclockwise turning is usual in the north, not a law.`,
      viz: tideViz,
    },
    {
      num: '6.7', kind: 'Phenomenon', name: 'Tsunamis as shallow-water waves',
      deps: ['fluid-9.2', 'waves-3.4'], tags: ['tsunami', 'shallow water', 'Green’s law', 'refraction'], credit: 'Green, 1838 (shoaling law)',
      refs: ['Vallis', 'George, Ketcheson & LeVeque 2019', 'Okal 2021', 'NOAA NCEI 2011 DART records', 'Amante & Eakins 2009 (ETOPO1)', 'Charette & Smith 2010 (mean depth)'],
      links: { source: 'https://arxiv.org/pdf/1901.04148', buoys: 'https://www.ngdc.noaa.gov/hazard/dart/2011honshu_dart.html', depths: 'https://coastwatch.pfeg.noaa.gov/erddap/info/etopo180/index.html', snell: 'https://www.earth.northwestern.edu/people/emile/PDF/EAO269.pdf', delay: 'https://www.eri.u-tokyo.ac.jp/en/?p=210', volume: 'https://tos.org/oceanography/assets/docs/23-2_charette.pdf' },
      statement: String.raw`A tsunami is typically hundreds of kilometres long, far longer than the ocean is deep, so it travels as a shallow-water wave at
$$c=\sqrt{gH},$$
about 680 km/h over the mean ocean depth of 3682 m. On a gentle slope it keeps its energy flux, which gives **Green’s law** for its height:
$$\frac{a}{a_0}=\Bigl(\frac{H_0}{H}\Bigr)^{1/4}\Bigl(\frac{b_0}{b}\Bigr)^{1/2},$$
where $b$ is the spacing of neighbouring wave paths. Paths bend toward shallower water by Snell’s law, so $\sin\theta/\sqrt{H}$ stays constant over parallel depth contours.`,
      idea: String.raw`The whole water column moves together, so depth alone sets the speed (fluid 9.2). In shallow water the front slows while the back is still in deep water. The wave shortens as $\sqrt H$ and, with energy flux $\tfrac12\rho g a^2\sqrt{gH}\,b$ conserved, grows taller. The part of a crest over shallow water also lags, which turns the crest and gathers energy onto ridges and headlands. A slope much shorter than the wave acts like a step instead: it reflects part of the wave and raises the rest less.`,
      caption: String.raw`**Japan, 2011:** the blue front is computed from sea-floor depth alone. Pick a buoy and compare it with the recorded wave. **Climbing a shelf:** widen the slope from 5 to 600 km and the wave passes from the step prediction (purple) to Green’s law (green). **Bending at a headland:** turn a canyon into a ridge and see where the paths crowd.`,
      scope: String.raw`Linear long waves; the formulas fail in the last stage near shore, where the height is no longer small against the depth, and in run-up. The front starts from a box (36–39.5°N, 142–144°E) chosen to resemble the rupture, not from a published source model, and follows least-time paths on a 0.25° depth grid between 15° and 60°N. Far from Japan the water had risen to a tenth of its first crest about 11 to 20 minutes after it, and the highest early crest, plotted here, passed 23 to 28 minutes after it. Part of that is the time a crest takes to build; part is known physics left out here, the give of the Earth and the compressibility of sea water, which can delay distant tsunamis by up to 15 minutes. The first jagged minutes in nearby records are shaking of the instruments.`,
      viz: tsunamiViz,
    },
  ],
};
