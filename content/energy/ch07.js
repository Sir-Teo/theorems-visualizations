// Energy, chapter 7: 7.1–7.3. Views in ch07.viz.js, models in ch07a.model.shared.js.
import { highVoltageViz, warOfCurrentsViz, threePhaseViz } from './ch07.viz.js';

const TESTER = 'Tester ch. 16 (syllabus guide; not read for this page)';
const KELVIN = 'https://archive.org/details/reportofbritisha82brit', THOMPSON = 'https://archive.org/details/polyphaseelectri00thomuoft', EDISON = 'https://inspectapedia.com/electric/Dangers_of_Electric_Lighting_Edison_1889.pdf', PEARL = 'https://edison.sas.rutgers.edu/images/archive/innovations/EL/PearlStreetHeadnote.pdf';

export default {
  collection: 'energy', chapter: 7,
  title: 'Electricity transmission',
  summary: String.raw`For the same power and the same wires, the heat lost in a line falls with the square of the voltage. This is why electricity travels at high voltage, why the transformer decided the first dispute over supply, and why the wires can be thin. Three phases in balance deliver a steady power without a return wire. On a network, real power follows the differences of voltage angle between places, and the linear “DC power flow” turns a grid into a weighted graph that can be solved at once. Reactive power goes with voltage: too little of it and the voltage sags, too much and it climbs. Direct current comes back where lines are long or run under the sea. The last lessons ask what a grid can really carry: a new line can lower the limit, and a safe grid must survive the loss of any one part.`,
  items: [
    {
      num: '7.1', kind: 'Proposition', name: 'High voltage cuts transmission losses',
      deps: ['circ-1.8'], see: ['circ-1.5', 'circ-3.5'], tags: ['transmission', 'joule heating', 'high voltage', 'economy of copper'],
      credit: 'W. Thomson (Lord Kelvin), 1881 (the cheapest wire)',
      refs: [TESTER, 'W. Thomson, On the Economy of Metal in Conductors of Electricity, British Association Report, York 1881 (printed 1882), pp. 526–528', 'World Bank, World Development Indicators, EG.ELC.LOSS.ZS, update of 16 December 2026 (CC BY 4.0; source: IEA)'],
      links: { 'Kelvin 1881': KELVIN, 'losses by country': 'https://data.worldbank.org/indicator/EG.ELC.LOSS.ZS' },
      statement: String.raw`A balanced three-phase line delivers the real power $P$ at the line-to-line voltage $V$ and power factor $\cos\varphi$, **both measured where the power arrives**. Each of its three wires has resistance $R$. Then each wire carries
$$I=\frac{P}{\sqrt3\,V\cos\varphi},$$
and the heat lost in all three is
$$P_{\rm loss}=3I^2R=\frac{P^2R}{V^2\cos^2\varphi}.$$
So for the same delivered power, the same wires and the same power factor, twice the voltage means half the current and **a quarter of the loss**.
If instead $V$ is held at the *sending* end, the loss is larger, and at $\cos\varphi=1$ no more than
$$P_{\max}=\frac{V^2}{4R}$$
can arrive at all.`,
      idea: String.raw`Power is voltage times current, but the heat in a wire depends on the current alone. The same power at a higher voltage needs less current, and the current enters squared.
A common slip is to write $V^2/R$ with the line voltage and to conclude that high voltage loses *more*. In $V^2/R$ the voltage must be the drop **along the wire**, which is small and shrinks as the line voltage rises.
Why it matters where $V$ is held: with a fixed voltage at the station, more current also means more drop, so the town receives less voltage and needs still more current. At $\cos\varphi=1$,
$$P=\sqrt3\,V I-3I^2R.$$
This is a parabola in $I$. Below its top, two currents deliver the same power; at the top half of the power sent is lost.
**The wire can be chosen too.** Interest on metal grows with the section $A$, the value of the heat falls as $1/A$. Their sum is least where the two are equal, which fixes the current per square millimetre. Then the loss share falls as $1/V$ only, but the metal shrinks as $1/V$ as well.`,
      caption: String.raw`**Test the law on a line:** the line is 100 km long with 3 Ω in each wire. Raise the voltage from 35 to 70 kV. The red wedge shrinks and the loss falls to a quarter. The gold dot slides down the blue line. Now hold the voltage at the station and go back to 35 kV. The loss is three times as large, and below 34.7 kV the 100 MW no longer arrive. Hold the voltage at the town again and lower the power factor: the same power needs more current.
**Choose the wire anew:** 100 MW again, at 1881 prices. Move the section until the gold dot lies at the bottom of the blue valley, or press the button. There the orange and the red line cross. Change the length: the costs move, the best section does not. Then compare the two lines on the right. The purple one has slope −2, the teal one −1.`,
      scope: String.raw`**What the law leaves out.** Only the resistance of the wires is counted, in a steady state. The first picture ignores the line’s inductance, which adds to the voltage drop but not to the heat. Leakage, corona (discharge into the air), the charging current of AC and the cost of insulation all grow with the voltage. The law alone would always ask for more volts; these set the limit.
**Kelvin’s rule** was read out at York in 1881. The inputs are his: copper at £70 a ton, 5% interest, £10 for a horse-power through a year, current flowing half the time. From them he found a section in square centimetres of “about a fiftieth” of the current in webers, now called amperes; his inputs give 1/53, that is 0.53 A/mm². He stressed that the length does not matter. This holds because both costs grow with length. It fails where heating or voltage drop sets the size, and poles, insulators and labour are not in the sum. Three wires, 100 MW and the voltages shown are our example, not his; so is the slider for the price of energy.
**Not a law about countries.** The World Bank’s figure for power lost in transmission *and distribution*, theft included, was 6.94% of world output in 2023 and 8.43% in 1990. For 2024 it ranges, among the countries we looked up, from 3.06% in Korea and China to 15.31% in Haiti. It mixes many voltages and causes and cannot test the law for one line.`,
      viz: highVoltageViz,
    },
    {
      num: '7.2', kind: 'Event', name: 'The war of the currents',
      deps: ['circ-7.13', 'energy-7.1'], see: ['circ-1.5'], tags: ['history', 'direct current', 'transformer', 'copper'],
      credit: 'Edison Electric Light Company; Westinghouse; Thomson–Houston; Stanley; Gaulard and Gibbs; and others, 1882–1891',
      refs: [TESTER, 'T. A. Edison, The Dangers of Electric Lighting, North American Review 149, November 1889, pp. 625–634', 'Edison Electric Light Company, A Warning [1887], a company pamphlet (parts read)', 'S. P. Thompson, Polyphase Electric Currents, 1895, pp. 106–110', 'Edison Papers, headnote on the Pearl Street station', 'J. Benjamin, The Lighting of Great Barrington, 2016, a company article', 'P. Fairley, San Francisco’s Secret DC Grid, IEEE Spectrum, 15 November 2012 (first half read)', 'NYC pulls plug on DC service, Electricity Forum'],
      links: { 'Edison 1889': EDISON, 'A Warning': 'https://archive.org/details/warningfromediso00edis', 'Thompson 1895': THOMPSON, 'Pearl Street': PEARL, 'Great Barrington': 'https://info.westinghousenuclear.com/blog/the-lighting-of-great-barrington-130-years-of-success', 'New York’s last DC': 'https://electricityforum.com/news/dcserviceinnyfinallypulled', 'San Francisco': 'https://spectrum.ieee.org/san-franciscos-secret-dc-grid' },
      statement: String.raw`In the 1880s companies fought over how to supply cities: direct current at lamp voltage, as in Edison’s New York district of 1882, or alternating current at high voltage with **transformers** at both ends, as shown by William Stanley at Great Barrington in 1886. Behind the dispute lies one law of copper. A two-wire feeder brings the power $P$ over the distance $L$ at the voltage $V$ and may lose the share $f$ of $P$. It needs wires of section
$$A=\frac{2\varrho LP}{fV^2},$$
and so the volume of copper
$$2LA=\frac{4\varrho L^2P}{fV^2}.$$
Here $\varrho$ is the resistivity. Copper grows with the *square* of distance and falls with the *square* of voltage. **The law is the same for direct and alternating current** (rms values, power factor 1).`,
      idea: String.raw`Alternation as such saves no copper. What counted was that a transformer changes an alternating voltage simply and with little loss, so that the street could have thousands of volts and the lamp a hundred. Direct current had no comparably simple device then. With today’s converters it is used for the longest links.
At lamp voltage the reach is short. If the wire carries the current density $J$, a drop of $fV$ is used up after
$$L=\frac{fV}{2\varrho J}.$$
For 110 V, a tenth lost and 1 A/mm² this is 320 m; at 2 A/mm² it is 160 m. The often quoted “station every mile” is of this order. It follows from the drop and the copper one accepts and is not a limit of nature.
Edison’s side had a partial answer: **three wires** at +110, 0 and −110 V. The lamps still get 110 V, but the outer wires work at 220. With a full middle wire and balanced lamps this takes 37.5% of the copper.`,
      caption: String.raw`**Light a town:** start with two wires at 110 V and count the stations. Take three wires: the reach doubles. Then take high voltage: one station is enough. Now let each transformer lose 5%. With only 10% allowed in all, nothing is left for the wire. Raise the allowance: at 11% there is a plan again, but at 3,000 V it takes 549 stations; at 17% one is enough. The purple curve is the law without transformers, for any kind of current.
**Pay for copper:** all wires are drawn to one scale, which changes to fit the thickest; the bar shows it. Double the distance: each bill grows fourfold, because the wires are twice as long and need twice the section. Raise the high voltage and watch only the orange wires shrink. At short distances they soon become too thin to be real, and the page says so.
**Lauffen to Frankfurt:** a real line of 170 km. Set the first tests, then the later one, and compare the blue curve with the green measurements. Change the load, which Thompson gives only for the later test. What the wires do not explain was lost in the machines at the ends.`,
      scope: String.raw`**The town is made up,** and so are its even streets. Wires run straight, all lamps burn, and the count is for a simple pattern of circles that covers the town, not a proven minimum. The 2% per transformer is our choice; the 1887 pamphlet of the Edison company reckons with 4.8% on average. Copper has 1.72·10⁻⁸ Ωm and 8,960 kg/m³. The sum looks at loss only. Over short distances it gives high-voltage wires so thin that they would burn out, so the saving shown there is not real. We warn above 5 A/mm², which is our choice; the true limit depends on thickness and cooling.
**The parties.** This was not simply Edison against Tesla. The Edison company stood against Westinghouse and Thomson–Houston; Stanley, Gaulard and Gibbs, and Déri, Bláthy and Zipernowsky worked on transformers. Edison wrote in 1889 that alternating current at 1,000 to 3,000 V was deadly, asked for legal limits, and said: “My personal desire would be to prohibit entirely the use of alternating currents.” High pressure, Edison wrote, served “solely” to save copper and real estate; the passage also covers direct-current arc lighting. The pamphlet claims a 20.6% advantage in power for Edison’s system. Accounts of Great Barrington, among them a Westinghouse company article, disagree about the street voltage, so we print none. These are statements by interested parties. Safety was a real question, and electric shocks did kill; this page does not count who was at fault.
**Lauffen–Frankfurt, 1891.** Three copper wires, 4 mm thick, about 60 tons. The official tests found 68.5 to 75.2% of the turbine’s energy at the lamps, 74% on average, at 7,500 to 8,500 V. We take these as voltages to earth, since the windings had an earthed centre and 25,000 V between wires is given as 14,000 to 15,000 V to earth; between wires this makes about 14 kV. A later test at 25,000 V and about 180 horse-power gave about 75%. The load of the first tests is not given, and frequency and transformers changed too, so the two results are no clean test of the law. In the bars we assume that both ends were equally efficient, and we count the load where it leaves the line. We know the official report only through Thompson.
**A slow end.** Con Edison in New York froze its direct-current network in 1928 and still had more than 4,600 customers on it in January 1998; the last were cut off in 2007. In 2012 more than 900 customers in San Francisco still took 250 V direct current.`,
      viz: warOfCurrentsViz,
    },
    {
      num: '7.3', kind: 'Model', name: 'Three-phase transmission',
      deps: ['circ-7.15', 'energy-7.1'], see: ['circ-2.1', 'circ-3.12'], tags: ['three-phase', 'neutral', 'constant power', 'copper'],
      credit: 'Ferraris, Dolivo-Dobrovolsky, Wenström, Hopkinson, Tesla, independently, late 1880s',
      refs: [TESTER, 'J. L. Kirtley, MIT 6.061 notes, ch. 3: Polyphase systems, 2011, pp. 1–7', 'S. P. Thompson, Polyphase Electric Currents, 1895, pp. 53–57', 'IEEE Poland Section, Long Distance Electric Power Transmission Using Three-Phase AC, 1891 (milestone text, 2025)'],
      links: { 'Kirtley ch. 3': 'https://ocw.mit.edu/courses/6-061-introduction-to-electric-power-systems-spring-2011/resources/mit6_061s11_ch3/', 'Thompson 1895': THOMPSON, 'inventors': 'https://r8.ieee.org/poland/2025/05/07/nowy-kamien-milowy-ieee-ieee-milestone-trzeci-z-inicjatywy-polskiej-sekcji-ieee-long-distance-transmission-of-electrical-power-using-three-phase-alternating-current-1891-1912' },
      statement: String.raw`Three sinusoidal voltages of the same size, each a third of a period after the last, feed three **equal linear** loads from a common point. Let $V$ and $I$ be the rms voltage and current of one phase and $\varphi$ the angle between them. Then at every instant
$$i_a+i_b+i_c=0,$$
so that the return wire carries nothing and may be left out, and
$$p_a+p_b+p_c=3VI\cos\varphi,$$
so that the total power does not pulse. Join the neutral wire, so that the voltages stay fixed, and make the loads **unequal**: at least one of the two fails. If all loads have the same angle, both fail, and the swing of the power, measured in full loads, is as large as the current in the neutral wire.`,
      idea: String.raw`Three arrows of equal length at 120° close to a triangle, so
$$\cos x+\cos(x-120^\circ)+\cos(x+120^\circ)=0.$$
Used once with $x=\omega t$, this removes the return current. The power of one phase swings at twice the frequency; there the three angles are again 120° apart, and the same identity removes the swing. With loads $g_a,g_b,g_c$ the leftover is in both cases
$$\abs{g_a+g_be^{-i120^\circ}+g_ce^{i120^\circ}}.$$
**Why three?** Two phases 90° apart also give steady power, but their return wire carries $\sqrt2$ times the current of a phase. Three is the smallest number with steady power *and* no return.
**Less metal?** At fixed loss, the metal of a line goes as the square of the sum of its wire currents. Between wires at voltage $V$, single-phase needs $P/V$ in each of two wires, three-phase $P/(\sqrt3V)$ in each of three. The ratio is $4:3$.`,
      caption: String.raw`**Load three phases:** with equal loads the triangle closes and the purple line is flat. Give them a load angle: each phase now sends power back for a while, yet the sum stays flat. Then take lamps off phase c. The triangle opens, a red arrow fills the gap, and the power starts to swing. Now cut the neutral: the lamps no longer share the voltage equally, and those on the phase with few lamps can burn out.
**Try other numbers of phases:** go from one to six and look for the first with a flat purple line and a flat red one. Then add a third harmonic to three phases. The power stays flat, but the return wire fills up.
**Weigh the metal:** press “match the loss” for each rival. Then change what is held equal, from voltage between wires to voltage to earth, and from rms to crest value. The winner changes.`,
      scope: String.raw`**Two conclusions, two conditions.** The voltages are stiff sines and the line itself has no impedance. If the neutral is cut under unequal loads, the common point moves. We solve for it; the voltages at the loads then differ from the normal value, and in a house this destroys appliances. Many electronic loads draw a third harmonic, which is in step in all three phases and adds in the neutral even in perfect balance.
**Unequal loads with different angles** can keep one conclusion without the other. Put a resistor on phase a, a coil on b and a capacitor on c, the last two drawing $1/\sqrt3$ of the resistor’s current. The neutral then carries nothing, yet the power swings between −1 and 3 times its mean. Exchange coil and capacitor: the power is steady, and the neutral carries twice the resistor’s current. The sliders here give all loads one common angle.
**“Three phases save copper” needs a basis.** Single-phase against three-phase, with equal power, distance and loss and power factor 1: at equal voltage *between wires*, three-phase takes 3/4 of the metal. At equal voltage *to earth* from both wires of a single-phase line, it saves nothing. Silvanus Thompson set out both reckonings in 1895 and described the quarrel that came from mixing them. Direct current with the same crest voltage to earth needs half the metal of three-phase; it pays in converter stations. The crest matters because insulation must stand it.
**How the bars are computed.** The metal is shared among the wires in the best way, in proportion to their currents. Two-phase with three *equal* wires would need 3.00 instead of 2.91 at equal voltage to earth. For the two-phase line “voltage between wires” is the highest one, between the two outer wires. Skin effect, inductance and insulation costs are left out.
**Credit.** The IEEE milestone text names Galileo Ferraris, Mikhail Dolivo-Dobrovolsky, Jonas Wenström, John Hopkinson and Nikola Tesla as independent inventors of polyphase power. For the line of 1891 (7.2) Thompson names Oskar von Miller for line and station, C. E. L. Brown for the generators and Dolivo-Dobrovolsky for the large motor.`,
      viz: threePhaseViz,
    },
  ],
};
