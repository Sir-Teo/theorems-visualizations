// Syllabus — Oceanography (curated course; see collection.js for references)
//
// Sources consulted (December 2026):
//   Textbooks
//   - R. H. Stewart, Introduction to Physical Oceanography (open; LibreTexts copy). Chapter list read: 1 voyage of discovery, 2 historical
//     setting, 3 physical setting, 4 atmosphere, 5 heat budget, 6 T, S and density, 7–8 equations of motion, 9 upper ocean and wind,
//     10 geostrophic currents, 11 wind-driven circulation, 12 vorticity, 13 deep circulation, 14 equatorial processes, 15 numerical models,
//     16 waves, 17 coastal processes and tides.
//     https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Physical_Oceanography_(Stewart)
//   - D. A. Segar, Introduction to Ocean Sciences (open; LibreTexts copy). Chapter list read: 1–3 the ocean planet, history, studying the
//     oceans, 4 plate tectonics, 5 water and seawater, 6 sediments, 7 ocean–atmosphere, 8 circulation, 9 waves, 10 tides, 11 coasts,
//     12 foundations of life, 13 coastal oceans and estuaries, 14 marine ecology, 15 ocean ecosystems, 16 human impacts, 17 critical concepts.
//     https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Ocean_Sciences_(Segar)
//   - Talley, Pickard, Emery & Swift, Descriptive Physical Oceanography, 6th ed. (2011). The chapter order was seen only through a bookseller
//     listing in a search result and the author’s page of supplements (S1, S7, S8, S15, S16), so refs name topics, not numbers.
//     https://talleylab.ucsd.edu/ltalley/DPO/supplementary/index.html
//   - C. B. Miller & P. A. Wheeler, Biological Oceanography, 2nd ed. (2012): contents not retrieved; cited by topic, following the courses below.
//   Compared in the review (December 2026): P. Webb, Introduction to Oceanography (LibreTexts copy, 14 chapters, among them primary
//     production, sediments, coastal oceanography, ice); An Introduction to the World’s Oceans, 10th ed. (McGraw-Hill, 18 chapters, with
//     separate chapters on plankton, nekton and benthos); Bosboom & Stive, Coastal Dynamics (LibreTexts, with longshore transport). Added
//     after it: longshore drift, coastal dead zones, a guide to the plankton, new and recycled production. Folded into neighbours:
//     Marsigli’s experiment (into 4.6) and Joly’s salt clock (into 7.1).
//     https://geo.libretexts.org/Bookshelves/Oceanography/Introduction_to_Oceanography_(Webb)
//     https://highered.mheducation.com/sites/0073376701/information_center_view0/table_of_contents.html
//     https://geo.libretexts.org/Bookshelves/Oceanography/Coastal_Dynamics_(Bosboom_and_Stive)
//   Courses
//   - MIT/WHOI 12.742 Marine Chemistry (Fall 2006), full calendar of 25 sessions:
//     https://ocw.mit.edu/courses/12-742-marine-chemistry-fall-2006/pages/syllabus/
//   - MIT/WHOI 12.808 Introduction to Observational Physical Oceanography (Fall 2004), topic list:
//     https://ocw.mit.edu/courses/12-808-introduction-to-observational-physical-oceanography-fall-2004/
//   - University of Georgia MARS 8010 Biological Oceanographic Processes (Fall 2019), class schedule:
//     https://marsci.uga.edu/sites/default/files/MARS8010_2019_Syllabus_Final_20190813.pdf
//   Encyclopedia
//   - Encyclopedia of Ocean Sciences, 3rd ed. (2019), volume plan from library records: 1 biogeochemistry, 2 marine life, 3 ocean dynamics,
//     4 seafloor processes, 5 technology, 6 ocean interfaces and human impacts. https://shop.elsevier.com/books/encyclopedia-of-ocean-sciences/cochran/978-0-12-813081-0
//   Voyaging, ice and historical data
//   - Polynesian Voyaging Society, Polynesian Wayfinding: https://hokulea.com/polynesian-wayfin
//   - S. H. Riesenberg on Puluwat navigation (1972, 1975); the 1975 paper quotes Gladwin on etak:
//     https://micronesica.org/sites/default/files/the_ghost_islands_of_the_carolines_by_riesenberg_s.h._-_micronesica_vol.11_no.1_jul._1975_o.pdf
//   - J. Genz et al., Oceanography 22 (2) (2009), doi:10.5670/oceanog.2009.52; Library of Congress on Marshallese charts:
//     https://blogs.loc.gov/maps/2021/11/the-unique-seafaring-charts-of-the-marshall-islands/
//   - Tupaia’s Map project, Potsdam: https://uni-potsdam.de/en/iaa-alc/tupaias-map ; the dispute: https://knowablemagazine.org/article/society/2021/reading-pacific-navigators-mysterious-map
//   - Wubei Zhi with the Mao Kun map and star charts, Library of Congress: https://www.loc.gov/item/2004633695/
//   - Ahmad ibn Majid: https://archive.aramcoworld.com/issue/200504/the.navigator.ahmad.ibn.majid.htm
//   - SIKU and the Inuit siku atlas: https://link.springer.com/chapter/10.1007/978-90-481-8587-0_14
//   - Hamacher & Norris and Norris on Yolngu tide knowledge: https://arxiv.org/pdf/0906.0155 , https://arxiv.org/pdf/1607.02215
//   - HMS Challenger temperatures as CSV, NOAA NCEI 0178641: https://ncei.noaa.gov/archive/accession/0178641
//
//   - Checks on single stories: Marsigli, Oceanography 18 (2) (2005), doi:10.5670/oceanog.2005.38; Forbes, Endeavour 30 (2006),
//     doi:10.1016/j.endeavour.2006.10.003; fish and pressure, PNAS (2014), doi:10.1073/pnas.1322003111; the bloom debate, Ecology 91 (2010),
//     doi:10.1890/09-1207.1; Challenger temperatures, Science 363 (2019), doi:10.1126/science.aar8413; Tupaia’s chart, corrections by its
//     authors, J. Pacific History 58 (2022), doi:10.1080/00223344.2022.2138291; deepest fish, Deep Sea Research I 199 (2023),
//     doi:10.1016/j.dsr.2023.104132; Finney’s 75 degrees is from the abstract of his paper.
//
// Owned by other collections and only cited here: rotation, Ekman layers, gyres, western boundary currents, abyssal circulation, eddies,
//   overturning, amphidromes, tsunamis (geo); acidification, carbonate buffering, carbon pumps, El Niño, warming and sea-level sources
//   (climate); linear water waves, ship wakes, bores as jumps (fluid, waves); spring and neap tides (astro); fishery models, food webs,
//   Redfield ratio, reef-shore competition (ecol); longitude, chronometer, dead reckoning, projections (geog); tidal and wave power (energy).
// Left out, and why: plate tectonics and marine geophysics (→ geol); ship and harbour design (→ engineering); law of the sea and fishery
//   agreements (→ law and politics); animal form and physiology beyond what the sea itself demands (→ zoology); coastal dune and river
//   processes (→ water and soils); ocean model numerics (→ pde, geo-10); naval uses of acoustics and routes to living communities’ closed knowledge.
// Voyaging items use published accounts by or with the navigators concerned. Marshallese, Carolinian and Hawaiian teaching is living
//   knowledge that belongs to families and schools: lessons must name their source and keep to what those holders chose to publish.
// Weighed and dropped to keep the size right: wave-growth spectra (JONSWAP), radiation stress, the form number of tides, mixing efficiency,
//   the viral shunt, bioluminescence, larval connectivity, species counts, the Arctic cold halocline, acoustic
//   thermometry, current meters. They are good candidates to append at the end of a chapter.
// Landmark papers: each DOI was checked against its Crossref record (December 2026).
export default {
  collection: 'ocean',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'The shape of the sea',
      summary: String.raw`The sea is one body of water in a basin of plains, ridges and trenches. This chapter gives a feel for its size: how deep it is, how thin it is for its width, and how fast pressure and darkness grow on the way down. Mud on the floor records what happened above it, and old shorelines show that the edge of the sea moves. Even the names and borders of the oceans are choices that people made.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'One ocean, many names', deps: [], refs: ['Stewart ch. 3', 'Segar ch. 1'],
          pic: 'Draw your own borders between the oceans on a globe seen from the South Pole, then compare them with the lines of the International Hydrographic Organization. Switch between names such as Moana-nui-a-Kiwa, Bahari ya Hindi and Pacific, and see which borders follow water and which follow convention.' },
        { num: '1.2', kind: 'Concept', name: 'The hypsometric curve: two levels of the Earth', deps: ['geol-5.2'], refs: ['Stewart ch. 3'],
          pic: 'Sort the grid cells of the ETOPO relief model by height and build the curve yourself. Two flat steps appear, the continents and the deep floor; move the water line and read how much land is gained or lost.' },
        { num: '1.3', kind: 'Phenomenon', name: 'Thinner than paper: the true scale of the ocean', deps: ['ocean-1.2'], refs: ['Stewart ch. 3'],
          pic: 'Guess the shape of an Atlantic section, then turn the vertical exaggeration down from 500 to 1. The basin collapses into a line, and you can test which slopes on familiar diagrams are really steep.' },
        { num: '1.4', kind: 'Concept', name: 'Reading the sea floor: shelf, slope, ridge, trench', deps: ['geol-3.3', 'ocean-1.3'], refs: ['Stewart ch. 3', 'Segar ch. 4'],
          pic: 'Drag a survey line across real relief data and label the shelf, canyon, abyssal plain, ridge and trench on the profile. Check your labels against slope and depth, and find places where the usual order fails.' },
        { num: '1.5', kind: 'Law', name: 'Pressure in the sea: one atmosphere every ten metres', deps: ['fluid-2.2'], refs: ['Talley: seawater properties'],
          pic: 'Lower a foam cup, a sealed bottle and an open bottle of air. Read the pressure at each depth and find when each one shrinks, breaks or simply fills; add the small compression of water and see how much deeper the real sea floor would lie without it.' },
        { num: '1.6', kind: 'Concept', name: 'Depth zones: sunlit, twilight, midnight', deps: ['ocean-1.2', 'ocean-1.5'], refs: ['Segar ch. 12'],
          pic: 'Dive with a lamp switched on or off and place the zone borders where light, temperature or life changes. Compare the volumes: most of the space on Earth where animals live lies below your last glimpse of daylight.' },
        { num: '1.7', kind: 'Phenomenon', name: 'What the sea floor is made of', deps: ['ocean-1.4'], refs: ['Segar ch. 6'],
          pic: 'Predict the mud under a chosen point from its depth, distance to land and plankton above: calcareous ooze, siliceous ooze, red clay, glacial or river mud. Then uncover a published sediment map and find where your rule fails.' },
        { num: '1.8', kind: 'Method', name: 'Dating a sediment core', deps: ['ocean-1.7', 'geol-2.6', 'climate-8.4'], refs: ['Segar ch. 6'],
          pic: 'Pin radiocarbon dates and an oxygen-isotope curve to a core and draw the age–depth line. Move one pin or add burrowing worms, and see how many centuries of detail are smeared away.' },
        { num: '1.9', kind: 'Phenomenon', name: 'Ice-age shores: why one sea level does not fit', deps: ['climate-6.6', 'ocean-1.2', 'geol-5.6'], refs: ['Segar ch. 11'], pic: 'Lower the sea by about 120 metres everywhere and compare your shoreline with dated shore marks from Sunda, Barbados, Scotland and Hudson Bay. Then let the land sink under the ice and rise after it melts, let the ice sheet’s gravity pull on the sea, and find why some old shores now lie deep under water and others high on land.' },
        { num: '1.10', kind: 'Paper', name: 'The Floors of the Oceans: I. The North Atlantic', paper: { authors: 'Bruce C. Heezen, Marie Tharp and Maurice Ewing', year: 1959, title: 'The Floors of the Oceans: I. The North Atlantic', venue: 'Geological Society of America Special Papers 65', doi: '10.1130/SPE65-p1' },
          introduces: [], deps: ['ocean-1.4', 'geol-3.2'], refs: ['Stewart ch. 3'],
          pic: 'Draw a relief map from a few ship tracks, as Marie Tharp did: sketch the floor between sounding lines, then reveal modern data. Test whether a valley along the ridge crest shows up from six profiles, or only once you expect it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Sea water',
      summary: String.raw`Sea water is a well-mixed salt solution, and its salts keep almost the same proportions everywhere. Salt lowers the freezing point and removes the odd density maximum of fresh water. Heat, salt and pressure together set density, the speed of sound and the way water masses are recognised. Light and sound travel through this fluid in opposite ways: light dies out within a few hundred metres, sound can cross an ocean.`,
      items: [
        { num: '2.1', kind: 'Law', name: 'Constant proportions of sea salt (Marcet’s principle)', deps: [], refs: ['Stewart ch. 6', 'Encyclopedia vol. 1'],
          pic: 'Dilute, evaporate and mix samples from different seas and plot each ion against chloride. The points stay on one line; then add river water, a hot vent or growing shells and find which ions leave it.' },
        { num: '2.2', kind: 'Definition', name: 'What is salinity? From chlorine to absolute salinity', deps: ['ocean-2.1'], refs: ['Stewart ch. 6', 'Talley: seawater properties'],
          pic: 'Measure one sample by drying, by chlorine titration, by conductivity and on the reference scale of 2010. Compare the answers, then add silica from the deep Pacific and find the method that misses it.' },
        { num: '2.3', kind: 'Phenomenon', name: 'The salt map: evaporation minus rain', deps: ['ocean-2.2', 'geo-8.5'], refs: ['Talley: water characteristics'],
          pic: 'Paint rain, evaporation and river outflow onto an ocean band and let salinity settle. Match the measured map with its salty subtropics, then say why the North Atlantic is saltier than the North Pacific and test your reason.' },
        { num: '2.4', kind: 'Phenomenon', name: 'Freezing point and density maximum of salt water', deps: ['geo-1.9', 'pchem-5.13'], refs: ['Talley: seawater properties'],
          pic: 'Cool a lake and a sea side by side and raise the salt. At about 24.7 grams per kilogram the density maximum meets the freezing point; above it chilled water keeps sinking until the mixed layer is at its freezing point, so ice comes later.' },
        { num: '2.5', kind: 'Concept', name: 'Potential temperature in deep water', deps: ['geo-1.3', 'ocean-1.5'], refs: ['Talley: seawater properties'],
          pic: 'A trench thermometer shows the water growing warmer towards the bottom. Lift parcels to the surface without heat exchange, correct each reading, and decide whether the column is really unstable.' },
        { num: '2.6', kind: 'Law', name: 'Light in the sea and why water is blue', deps: ['waves-4.15'], refs: ['Stewart ch. 6', 'Miller & Wheeler: light'],
          pic: 'Lower a Secchi disc and a set of coloured fish. Add chlorophyll, silt or brown river water, see which colour goes deepest, and turn a disc depth into an attenuation coefficient.' },
        { num: '2.7', kind: 'Model', name: 'The speed of sound in sea water', deps: ['waves-1.11', 'ocean-1.5'], refs: ['Stewart ch. 3'],
          pic: 'Change temperature, salt and pressure one at a time and rank their effects on sound speed. Then feed in a real cast and see why speed falls with depth, reaches a minimum and rises again.' },
        { num: '2.8', kind: 'Phenomenon', name: 'The deep sound channel', deps: ['ocean-2.7', 'waves-4.6'], refs: ['Stewart ch. 3'],
          pic: 'Aim sound rays from a source at a depth you choose. Rays near the speed minimum bend back again and again; move the source, or cool the surface to polar values, and see the channel rise to the top.' },
        { num: '2.9', kind: 'Method', name: 'The temperature–salinity diagram', deps: ['geo-1.9', 'ocean-2.5'], refs: ['Talley: data analysis'],
          pic: 'Plot casts from the World Ocean Database as temperature against salinity, with depth hidden. Group casts by curve shape, then reveal the map and see which oceans you separated without knowing where you were.' },
        { num: '2.10', kind: 'Paper', name: 'The composition of Standard Seawater', paper: { authors: 'Frank J. Millero, Rainer Feistel, Daniel G. Wright and Trevor J. McDougall', year: 2008, title: 'The composition of Standard Seawater and the definition of the Reference-Composition Salinity Scale', venue: 'Deep Sea Research Part I 55 (1): 50–72', doi: '10.1016/j.dsr.2007.10.001' },
          introduces: [], deps: ['ocean-2.1', 'ocean-2.2'], refs: [],
          pic: 'Assemble one kilogram of Standard Seawater from the paper’s table of ions. Balance the electric charge, compare your mass of salt with the conductivity value, and find why the two scales differ by about half a percent.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'The restless surface and mixing',
      summary: String.raw`Wind and sunlight work on the top of the ocean first. They stir and warm a surface layer that deepens in winter and thins in summer. Below it, mixing is weak and patchy: it depends on breaking internal waves, on salt fingers and on currents folding water into thin streaks. Because mixing cannot be seen directly, much of the chapter is about ways to measure it with dye, tracers and fast thermometers.`,
      items: [
        { num: '3.1', kind: 'Law', name: 'Wind stress on the sea', deps: ['fluid-11.3'], refs: ['Stewart ch. 4'],
          pic: 'Average the wind first and square it later, or square it first: feed one gusty week of buoy winds through both routes. See how much push a monthly mean loses, and how the drag coefficient changes the result.' },
        { num: '3.2', kind: 'Model', name: 'The heat budget of the sea surface', deps: ['climate-1.2', 'climate-6.1'], refs: ['Stewart ch. 5'],
          pic: 'Set sun, cloud, wind, humidity and air temperature, and balance the four fluxes at the surface. Find the conditions that cool a warm sea fastest: cold, dry wind over the Kuroshio beats a cloudy winter day.' },
        { num: '3.3', kind: 'Model', name: 'The mixed layer through the year', deps: ['geo-1.10', 'ocean-3.2'], refs: ['Stewart ch. 6', 'Talley: water characteristics'],
          pic: 'Drive a water column with the winds and heat of Ocean Station Papa. Time the spring warming and autumn gales, and compare your layer depth with the measured seasons; one storm can undo a month of sunshine.' },
        { num: '3.4', kind: 'Phenomenon', name: 'Langmuir circulation: streaks along the wind', deps: ['fluid-1.9', 'ocean-3.1'], refs: ['Stewart ch. 9'],
          pic: 'Scatter floating weed and neutrally buoyant dye under a steady wind and waves. The weed gathers in lines while the dye sinks beneath them; turn off the waves or the wind and find that both are needed.' },
        { num: '3.5', kind: 'Concept', name: 'Stirring is not mixing', deps: ['pde-1.4'], refs: ['Encyclopedia vol. 3'],
          pic: 'Stir a dye patch into thin streaks with molecular diffusion switched off, then on. Measure variance and total gradient: stirring sharpens edges, and only diffusion makes the colour uniform.' },
        { num: '3.6', kind: 'Method', name: 'Dye patches and eddy diffusivity', deps: ['ocean-3.5', 'fluid-11.8'], refs: ['Stewart ch. 8', 'Encyclopedia vol. 3'],
          pic: 'Release dye patches of different size and measure how their spread grows with time. Fit one diffusivity to each, plot them against patch size, and find that no single number serves both a bay and a gyre.' },
        { num: '3.7', kind: 'Phenomenon', name: 'Salt fingers and double diffusion', deps: ['ocean-2.9', 'geo-1.4'], refs: ['Stewart ch. 8', 'Encyclopedia vol. 3'],
          pic: 'Put warm salty water over cold fresh water, stable by density. Heat leaks sideways faster than salt and thin fingers sink; swap the layers and get steps instead, then find both regimes on a temperature–salinity diagram.' },
        { num: '3.8', kind: 'Method', name: 'Releasing a tracer and coming back months later', deps: ['ocean-3.6', 'geo-9.4'], refs: ['Stewart ch. 8', 'Encyclopedia vol. 3'],
          pic: 'Inject a harmless tracer on one density surface, choose where the ship samples it after six months, and fit its vertical spread. Compare your diffusivity with the value the global balance needs, and hunt for the missing mixing over rough sea floor.' },
        { num: '3.9', kind: 'Method', name: 'When is warm water a marine heatwave?', deps: ['ocean-3.3', 'climate-9.7'], refs: ['Segar ch. 16'],
          pic: 'Set a baseline, a percentile and a minimum length for a daily temperature record from Western Australia. Count events, then move the baseline forward by thirty years and see the same summer change its label.' },
        { num: '3.10', kind: 'Paper', name: 'Surface Motion of Water Induced by Wind', paper: { authors: 'Irving Langmuir', year: 1938, title: 'Surface Motion of Water Induced by Wind', venue: 'Science 87 (2250): 119–123', doi: '10.1126/science.87.2250.119' },
          introduces: ['ocean-3.4'], deps: ['fluid-1.9'], refs: [],
          pic: 'Repeat the lake experiments with umbrellas hung at depth, floating leaves and dye. Use only their drift to sketch the hidden cells, then change the wind and predict how soon the lines turn.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Water masses, straits and currents',
      summary: String.raw`Currents are hard to watch, so oceanographers long inferred them from the slope of density surfaces. Water keeps the temperature, salt and gases it gained at the surface, and these labels show where it came from and how long ago it left. Narrow straits and sills control what passes between basins. Some currents turn with the monsoon, some hide below the surface, and one large current is now watched for signs of slowing.`,
      items: [
        { num: '4.1', kind: 'Method', name: 'Currents from two casts: dynamic height', deps: ['geo-3.4', 'geo-1.9'], refs: ['Stewart ch. 10', 'Talley: dynamics'],
          pic: 'Drop two casts across a current, stack up the density differences and read the speed at every depth. Slide the assumed “level of no motion” and see the transport change, even change sign; then let one float or a satellite slope pin it down.' },
        { num: '4.2', kind: 'Concept', name: 'Water masses and their birthplaces', deps: ['ocean-2.9', 'ocean-2.3'], refs: ['Talley: global circulation', 'Stewart ch. 13'],
          pic: 'Follow a tongue of low salinity or high oxygen through a north–south Atlantic section. Name each layer by its source, then check it against a second tracer that may tell another story.' },
        { num: '4.3', kind: 'Method', name: 'The mixing triangle: how much of each water?', deps: ['ocean-4.2', 'cg-1.1'], refs: ['Stewart ch. 13', 'Talley: data analysis'],
          pic: 'Place three source waters as corners on a temperature–salinity diagram and read each sample as a recipe. Move a corner or add a fourth source, and find when two properties are no longer enough.' },
        { num: '4.4', kind: 'Phenomenon', name: 'Deep convection: chimneys of sinking water', deps: ['ocean-2.4', 'geo-1.4'], refs: ['Talley: Atlantic; Nordic Seas', 'Stewart ch. 13'],
          pic: 'Prepare the Labrador Sea or the Gulf of Lion for winter with cold wind and a doming current. Cool it until the column turns over, then lay a thin lid of fresh meltwater on top and see sinking stop.' },
        { num: '4.5', kind: 'Phenomenon', name: 'Overflows: waterfalls under the sea', deps: ['ocean-4.4', 'fluid-2.4'], refs: ['Talley: Atlantic; Nordic Seas', 'Encyclopedia vol. 3'],
          pic: 'Let dense water spill over the Denmark Strait sill and slide down the slope. Change how much it drags in from the sides; the descending plume doubles its transport but arrives lighter than it left.' },
        { num: '4.6', kind: 'Law', name: 'Knudsen’s relations: what a strait must carry', deps: ['ocean-2.2', 'fluid-1.5'], refs: ['Talley: budgets'],
          pic: 'Give a basin rain, rivers and evaporation, plus the salinity of inflow and outflow. Conserve water and salt to get both flows; turn the Black Sea into a Mediterranean by changing the sign of one term. Then test the two layers as Luigi Ferdinando Marsigli did in 1681, with dyed salt and fresh water in a box with two holes.' },
        { num: '4.7', kind: 'Phenomenon', name: 'Currents that turn with the monsoon', deps: ['geo-8.7', 'geo-4.2'], refs: ['Talley: Indian Ocean'],
          pic: 'Step through the months and place drifters off Somalia, Oman and Sri Lanka. Find when the Somali Current reverses, where cold water rises, and which coast you would choose for a drift to India in July and in January.' },
        { num: '4.8', kind: 'Phenomenon', name: 'The Equatorial Undercurrent', deps: ['geo-4.6', 'climate-6.7'], refs: ['Stewart ch. 14'],
          pic: 'Pile up warm water in the west with the trade wind and measure flow at each depth. Below the surface the water runs east, against the wind; weaken the trades as in an El Niño year and watch it fade.' },
        { num: '4.9', kind: 'Method', name: 'How old is this water? Tracer clocks', deps: ['geol-2.1', 'ocean-4.3', 'climate-7.15'], refs: ['Stewart ch. 13', 'MIT 12.742 session 3'],
          pic: 'Date a deep sample by radiocarbon and by man-made chlorofluorocarbons. Mix old and young water in one bottle and see the clocks disagree: a tracer age is an average with a bias, not a birthday.' },
        { num: '4.10', kind: 'Hypothesis', name: 'Is the Atlantic overturning slowing? (contested)', deps: ['geo-9.7', 'climate-5.8'], refs: ['Talley: S15', 'Encyclopedia vol. 3'],
          pic: 'Fit trends to the RAPID record at 26.5° N, which starts in 2004, from any start year to any end year. Add a longer indirect record of a cool patch south of Greenland, and state what each line of evidence can and cannot show.' },
        { num: '4.11', kind: 'Paper', name: 'A deep countercurrent in the western North Atlantic', paper: { authors: 'J. C. Swallow and L. V. Worthington', year: 1961, title: 'An observation of a deep countercurrent in the Western North Atlantic', venue: 'Deep Sea Research 8 (1): 1–19', doi: '10.1016/0146-6313(61)90011-9' },
          introduces: [], deps: ['geo-9.3', 'ocean-4.1'], refs: [],
          pic: 'Track pinging floats under the Gulf Stream, set the reference level so that the density field agrees with them, and find water running south below the stream. Decide how many floats would convince you of Stommel’s prediction.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Waves and the shore',
      summary: String.raw`A sea is a crowd of waves of many lengths. Wind speed, distance and time decide how large they grow, and the long ones outrun the storm that made them. Near land they slow, turn, steepen and break, and what is left of their momentum drives water and sand along the beach and back out to sea. Under the surface, layers of different density carry slow waves of their own.`,
      items: [
        { num: '5.1', kind: 'Model', name: 'Fetch, duration and wind: how seas grow', deps: ['waves-1.4', 'ocean-3.1'], refs: ['Stewart ch. 16', 'Segar ch. 9'],
          pic: 'Blow a chosen wind over a lake, the North Sea and the Southern Ocean. Decide in each case whether distance or time stops the growth, and find where a stronger wind hardly helps.' },
        { num: '5.2', kind: 'Definition', name: 'Significant wave height', deps: ['waves-1.6'], refs: ['Stewart ch. 16'],
          pic: 'Count crests in a buoy record and average the highest third. Compare it with your eye estimate and four times the standard deviation, then predict the largest wave you should expect in three hours.' },
        { num: '5.3', kind: 'Method', name: 'From a wave record to its spectrum', deps: ['sig-8.9', 'ocean-5.2'], refs: ['Stewart ch. 16'],
          pic: 'Take a public buoy record from the NDBC and split it into frequencies. Find two peaks, name one as local sea and one as distant swell, then change record length and see false peaks come and go.' },
        { num: '5.4', kind: 'Method', name: 'Finding a storm from its swell', deps: ['waves-3.7', 'waves-3.5', 'ocean-5.3'], refs: ['Stewart ch. 16'],
          pic: 'Read the arrival time of each swell period at one beach. The long waves come first; draw the line through frequency and time to get the distance and date of the storm, then pick its place on a globe.' },
        { num: '5.5', kind: 'Phenomenon', name: 'Stokes drift', deps: ['fluid-9.1', 'fluid-1.4'], refs: ['Encyclopedia vol. 3'],
          pic: 'Track one particle under a passing wave. Its circles do not quite close; raise the steepness and the depth, compare the forward creep with your estimate, and add a current that hides it.' },
        { num: '5.6', kind: 'Phenomenon', name: 'Shoaling and refraction at the coast', deps: ['fluid-9.2', 'waves-4.6'], refs: ['Stewart ch. 17', 'Segar ch. 9'],
          pic: 'Send parallel swell over a sea floor you can reshape. Find where wave paths focus on headlands and spread in bays, then cut a submarine canyon, as at Nazaré in Portugal, and find both the calm strip and the place of giant waves.' },
        { num: '5.7', kind: 'Model', name: 'Spilling, plunging, surging: how waves break', deps: ['ocean-5.6'], refs: ['Stewart ch. 17', 'Segar ch. 9'],
          pic: 'Set beach slope and wave steepness and predict the breaker before it falls. Collect your cases on one graph of the surf similarity number, and find a beach that turns from surging to spilling when a storm arrives.' },
        { num: '5.8', kind: 'Phenomenon', name: 'Rip currents', deps: ['ocean-5.7', 'fluid-2.12'], refs: ['Stewart ch. 17'],
          pic: 'Cut a gap in a sandbar and let the waves break. Find the outward stream by the calm-looking strip, then test a floating person’s choices: swim against it, float, or move along the beach.' },
        { num: '5.9', kind: 'Phenomenon', name: 'Longshore drift: the beach is a river of sand', deps: ['ocean-5.6', 'ocean-5.7'], refs: ['Segar ch. 11', 'Stewart ch. 17'],
          pic: 'Turn the waves so that they strike the beach at a slant and count the sand that passes. Build a jetty, as at the port of Cotonou in Benin, and watch one side grow while the other retreats; then try more groynes, dredging or added sand and see who downstream pays.' },
        { num: '5.10', kind: 'Phenomenon', name: 'Rogue waves: rare or a different kind?', deps: ['ocean-5.2', 'fluid-9.8'], refs: ['Stewart ch. 16', 'Encyclopedia vol. 3'],
          pic: 'Generate days of random sea and wait for a wave over twice the significant height. Compare the count with the Draupner record of 1 January 1995, then add crossing seas or a current and see which explanation needs fewer surprises.' },
        { num: '5.11', kind: 'Phenomenon', name: 'Seiches: when a harbour rings', deps: ['waves-2.1', 'fluid-9.2'], refs: ['Segar ch. 9', 'Encyclopedia vol. 3'],
          pic: 'Tap a basin with wind or a pressure jump and time its sloshing. Change length, depth and an open end, match the period of Lake Geneva, and find the harbour shape that answers to a small outside wave.' },
        { num: '5.12', kind: 'Phenomenon', name: 'Dead water and internal waves', deps: ['fluid-9.9'], refs: ['Stewart ch. 8', 'Encyclopedia vol. 3'],
          pic: 'Steam slowly over a thin fresh layer, as Nansen did with the Fram off Siberia in 1893. At one speed the engine’s work goes into hidden waves and the ship almost stops; change layer depth or speed until it breaks free.' },
        { num: '5.13', kind: 'Paper', name: 'Propagation of ocean swell across the Pacific', paper: { authors: 'F. E. Snodgrass, G. W. Groves, K. F. Hasselmann, G. R. Miller, W. H. Munk and W. H. Powers', year: 1966, title: 'Propagation of ocean swell across the Pacific', venue: 'Philosophical Transactions of the Royal Society of London A 259 (1103): 431–497', doi: '10.1098/rsta.1966.0022' },
          introduces: [], deps: ['ocean-5.4'], refs: ['Stewart ch. 16'],
          pic: 'Follow one Southern Ocean storm past six stations from New Zealand to Alaska. Correct for spreading, compare what is left of each frequency, and find how little long swell loses on the way.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Tides, sea level and estuaries',
      summary: String.raw`The tide is a sum of regular rhythms, so a month of records can predict years ahead. Coasts change these rhythms: bays resonate, shallow rivers steepen the flood, and the sea floor turns some of the tide into waves inside the ocean. People predicted tides long before they had a theory of gravity. Storms and slow land movement add to the tide, and in estuaries it meets the river.`,
      items: [
        { num: '6.1', kind: 'Definition', name: 'Tidal constituents: M2, S2, K1, O1', deps: ['astro-3.1', 'mech-9.3'], refs: ['Stewart ch. 17'],
          pic: 'Turn on one rhythm at a time and build a month of tide. Match a real curve with as few as possible, and find the pair whose beat makes the spring–neap cycle.' },
        { num: '6.2', kind: 'Algorithm', name: 'Harmonic analysis of a tide gauge', deps: ['ocean-6.1', 'stat-12.2'], refs: ['Stewart ch. 17'],
          pic: 'Fit constituents by least squares to an hourly public gauge record. Shorten it until two neighbours can no longer be told apart, then predict next month and look at what is left over: that is the weather.' },
        { num: '6.3', kind: 'Invention', name: 'The tide-predicting machine', deps: ['ocean-6.2'], refs: ['Stewart ch. 17'],
          pic: 'Set cranks and pulleys for the constituents of a port and turn the handle. The cord adds the motions and draws a year of tides; set one crank at the wrong phase and find the day the error is worst.' },
        { num: '6.4', kind: 'Concept', name: 'Tide knowledge before Newton', deps: ['ocean-6.1', 'astro-3.1'], refs: ['Stewart ch. 2'],
          pic: 'Predict high water from the Moon alone with three published rules: a table for the Qiantang bore dated 1056, a thirteenth-century table for London Bridge, and the Yolngu account of a Moon that fills and empties. Score them on real dates before judging the reasons they give.' },
        { num: '6.5', kind: 'Phenomenon', name: 'Resonant bays: the great tides of Fundy', deps: ['geo-6.6', 'ocean-5.11'], refs: ['Stewart ch. 17'],
          pic: 'Lengthen and deepen a bay until its own period comes near 12.4 hours and the range soars. Place a barrier for tidal power, retune the bay, and see tides change on coasts far away.' },
        { num: '6.6', kind: 'Phenomenon', name: 'Tidal bores', deps: ['fluid-9.7', 'ocean-6.5'], refs: ['Stewart ch. 17'],
          pic: 'Send a large tide into a narrowing, shoaling river until its front becomes a wall. Predict its speed from the two depths, compare the Qiantang, the Amazon’s pororoca and the Batang Lupar’s benak, then dredge the channel and lose it.' },
        { num: '6.7', kind: 'Phenomenon', name: 'Internal tides over undersea ridges', deps: ['fluid-9.9', 'geo-6.6'], refs: ['Stewart ch. 17', 'Encyclopedia vol. 3'],
          pic: 'Slosh layered water over a ridge and watch beams leave its flanks. Change the slope until it matches the beam angle, and read how much of the surface tide has turned into motion below.' },
        { num: '6.8', kind: 'Model', name: 'Storm surges', deps: ['ocean-3.1', 'geo-3.9', 'ocean-6.1'], refs: ['Stewart ch. 17'],
          pic: 'Bring an invented cyclone over the wide shallow shelf of the northern Bay of Bengal and then over a steep island. Shift the landfall by six hours and separate the parts due to wind, low pressure and tide.' },
        { num: '6.9', kind: 'Phenomenon', name: 'Relative sea level: the land moves too', deps: ['climate-6.5', 'climate-6.6'], refs: ['Stewart ch. 3', 'Encyclopedia vol. 6'],
          pic: 'Compare long gauge records from Stockholm, Manila, Fremantle and Galveston in the PSMSL archive. Add land motion from satellite positioning, and split each trend into sea that rises and ground that rises or sinks.' },
        { num: '6.10', kind: 'Model', name: 'Estuaries: salt wedge to well mixed', deps: ['ocean-4.6', 'geo-7.6'], refs: ['Talley: S8', 'Segar ch. 13'],
          pic: 'Set river flow and tidal range and draw the salt lines from river to sea. Move from a sharp wedge to a mixed estuary and follow the bottom water inland; then cut the river for a dry season and see salt reach a farm intake.' },
        { num: '6.11', kind: 'Paper', name: 'Significant dissipation of tidal energy in the deep ocean', paper: { authors: 'G. D. Egbert and R. D. Ray', year: 2000, title: 'Significant dissipation of tidal energy in the deep ocean inferred from satellite altimeter data', venue: 'Nature 405 (6788): 775–778', doi: '10.1038/35015531' },
          introduces: [], deps: ['ocean-6.7', 'astro-3.2'], refs: ['Stewart ch. 17'],
          pic: 'Balance the energy that flows in and out of map boxes drawn over shelves and ridges. About a quarter to a third goes missing over deep rough floor; change the noise and find how large a box you need to trust the result.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'The chemistry of the sea',
      summary: String.raw`Rivers, winds and hot springs feed the sea, and mud, shells and gases carry matter out again. How long an element stays decides how evenly it is spread. Plankton take up nutrients and carbon at the surface, and sinking remains give them back at depth, which leaves clear patterns in oxygen, nitrate and iron. Fertiliser from land now adds to them near many coasts. Reading these patterns is the main skill here, and some proposals to change them on purpose are examined with care.`,
      items: [
        { num: '7.1', kind: 'Definition', name: 'Residence times of the elements in the sea', deps: ['ecol-7.5', 'ocean-2.1'], refs: ['MIT 12.742 session 6', 'Encyclopedia vol. 1'],
          pic: 'Divide the store of sodium, calcium, silicon and iron by the river supply and rank them against one ocean stirring of about a thousand years. Then follow John Joly, who in 1899 read the sodium time as the age of the Earth, and find the assumption that failed.' },
        { num: '7.2', kind: 'Phenomenon', name: 'Hot springs as a chemical reactor', deps: ['geol-4.5', 'ocean-7.1'], refs: ['MIT 12.742 session 9'],
          pic: 'Push cold sea water through hot basalt and read the composition at the outlet: magnesium gone, metals and sulfide gained. Balance the river supply of magnesium by choosing the flow, and compare it with the heat the crust can give.' },
        { num: '7.3', kind: 'Concept', name: 'Profiles tell stories: conserved, recycled, scavenged', deps: ['ocean-7.1', 'ecol-7.6'], refs: ['MIT 12.742 session 1', 'Encyclopedia vol. 1'],
          pic: 'Sort unlabelled GEOTRACES profiles of zinc, aluminium, cadmium, lead and salt into families by shape. Then compare Atlantic with Pacific profiles: which family grows along the deep current and which fades?' },
        { num: '7.4', kind: 'Method', name: 'How much has this water breathed? Oxygen use', deps: ['climate-7.3', 'ecol-7.6'], refs: ['Stewart ch. 13', 'MIT 12.742 session 16'],
          pic: 'Subtract measured oxygen from the amount the water could hold at the surface. Turn the gap into released nitrate and carbon, then test the weak step by letting water leave the surface not quite full.' },
        { num: '7.5', kind: 'Phenomenon', name: 'Oxygen minimum zones', deps: ['ocean-7.4', 'geo-4.4'], refs: ['Segar ch. 15', 'Talley: Pacific; Indian'],
          pic: 'Supply sinking food from above and oxygen by slow currents, and find the depth where oxygen nearly runs out. Match the shadow zones off Peru, Namibia and in the Arabian Sea, then warm the surface and see how solubility and circulation share the loss.' },
        { num: '7.6', kind: 'Phenomenon', name: 'Coastal dead zones', deps: ['ocean-7.4', 'ocean-6.10', 'ecol-7.10'], refs: ['Segar ch. 13', 'Encyclopedia vol. 6'],
          pic: 'Send spring river water with fertiliser over an invented shelf. Set its nitrogen load, the layering and the storms, and map where bottom oxygen falls below 2 milligrams per litre; then cut the load by a third and see why a windy year can hide success or failure.' },
        { num: '7.7', kind: 'Concept', name: 'The marine nitrogen cycle and N*', deps: ['ecol-7.6', 'ocean-7.5', 'mbio-3.9'], refs: ['MIT 12.742 session 23'], pic: 'Plot nitrate against phosphate for thousands of bottles and measure the distance from the usual line. Map the gains and losses, name places of nitrogen fixation and of denitrification, and test what a wrong ratio would do.' },
        { num: '7.8', kind: 'Phenomenon', name: 'Nutrients left over: the role of iron', deps: ['ocean-7.3', 'mathbio-5.3'], refs: ['Miller & Wheeler: nutrients', 'MIT 12.742 session 14'],
          pic: 'Bring bottles of Southern Ocean water into the light and add nitrate, silicate or a trace of iron. Find the limiting ingredient, then lay a dust map over the leftover nitrate and look for places that do not fit.' },
        { num: '7.9', kind: 'Model', name: 'Gas exchange: how fast the sea breathes', deps: ['climate-7.3', 'ocean-3.3'], refs: ['MIT 12.742 session 11'],
          pic: 'Set wind, mixed-layer depth and a starting imbalance. Oxygen settles in weeks but carbon dioxide takes most of a year; compare several published wind rules and see how far apart they are in a storm.' },
        { num: '7.10', kind: 'Phenomenon', name: 'The snow line of the sea floor (carbonate compensation)', deps: ['climate-7.4', 'ocean-1.7'], refs: ['MIT 12.742 session 7', 'Segar ch. 6'],
          pic: 'Drop shells on a ridge flank and let dissolution grow with depth. Find the level where no chalk is left, explain why it lies deeper in the Atlantic than in the Pacific, then add acid from carbon dioxide and wait.' },
        { num: '7.11', kind: 'Model', name: 'The Martin curve: how sinking carbon fades', deps: ['climate-7.6', 'ecol-7.7'], refs: ['MIT 12.742 session 16'],
          pic: 'Fit a power law to sediment-trap catches at eight depths. Change its exponent a little and read how much carbon now returns to the air; try warm and cold water and ask if one curve can serve all seas.' },
        { num: '7.12', kind: 'Hypothesis', name: 'Removing carbon with the sea (contested)', deps: ['climate-7.4', 'climate-7.6', 'ocean-7.8'], refs: ['Encyclopedia vol. 6'],
          pic: 'Compare an invented iron trial, an alkaline-mineral trial and a control over fifty years. Count what stays out of the air, what comes back, what is stolen from waters downstream, and what a monitoring ship could prove; no option wins on every line.' },
        { num: '7.13', kind: 'Paper', name: 'Iron deficiency limits phytoplankton growth', paper: { authors: 'John H. Martin and Steve E. Fitzwater', year: 1988, title: 'Iron deficiency limits phytoplankton growth in the north-east Pacific subarctic', venue: 'Nature 331 (6154): 341–343', doi: '10.1038/331341a0' },
          introduces: ['ocean-7.8'], deps: ['ocean-7.3'], refs: [],
          pic: 'Run the bottle experiment with clean and with rusty equipment. Only the clean series shows the effect of iron; find how much contamination would have hidden the discovery.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Plankton and the engine of production',
      summary: String.raw`Almost all food in the sea starts with drifting cells too small to see. They need light from above and nutrients from below, and the balance between the two makes blooms and deserts. Much of what they make passes through bacteria and viruses before any fish can eat it. The chapter measures production in bottles, from space and in simple models, and follows the largest daily migration on Earth.`,
      items: [
        { num: '8.1', kind: 'Concept', name: 'Who is who in the plankton', deps: ['ocean-1.6'], refs: ['Miller & Wheeler: phytoplankton; zooplankton', 'Segar ch. 14'],
          pic: 'Pour a drawn sample through nets of different mesh and sort the catch by size, by food and by life story: diatoms, coccolithophores, copepods, jellies, and the young of crabs and fish that drift only for a while. Count what the finest net still loses.' },
        { num: '8.2', kind: 'Principle', name: 'Why small cells rule poor water', deps: ['ecol-1.4', 'physio-1.3'], refs: ['Miller & Wheeler: phytoplankton'],
          pic: 'Grow round, long and hollow cells and let nutrients diffuse to them. Lower the supply until the big cells starve, then add grazers that prefer small food and see why large diatoms still exist.' },
        { num: '8.3', kind: 'Model', name: 'Photosynthesis against light', deps: ['ecol-7.1', 'ocean-2.6'], refs: ['Miller & Wheeler: photosynthesis', 'MIT 12.742 session 13'],
          pic: 'Hang bottles at several depths and fit a curve with a slope, a ceiling and damage in bright light. Find the depth where growth only just pays for respiration, then move it with clouds or cloudy water.' },
        { num: '8.4', kind: 'Model', name: 'Sverdrup’s critical depth', deps: ['ocean-8.3', 'ocean-3.3'], refs: ['Miller & Wheeler: spring bloom'],
          pic: 'Stir cells through a layer whose depth you control. Add up gains near the surface and losses all the way down, and find the depth at which a bloom can start; then run a North Atlantic spring.' },
        { num: '8.5', kind: 'Hypothesis', name: 'What starts the spring bloom? (contested)', deps: ['ocean-8.4', 'mathbio-3.3'], refs: ['Miller & Wheeler: spring bloom'],
          pic: 'Compare three rules on one yearly record: shallow layer, weak turbulence, and grazers diluted by winter mixing. Each predicts a different start date and growth rate, so pick the measurement that could tell them apart.' },
        { num: '8.6', kind: 'Method', name: 'Light bottles, dark bottles and carbon-14', deps: ['ocean-8.3', 'geol-2.1'], refs: ['Miller & Wheeler: primary production', 'MIT 12.742 session 13'],
          pic: 'Measure production by oxygen change and by carbon-14 uptake in the same water. Vary cell density and length of incubation, and find when one method sees nothing and when the other counts something between gross and net.' },
        { num: '8.7', kind: 'Concept', name: 'New and recycled production: the f-ratio', deps: ['ocean-8.6', 'ecol-7.6', 'ocean-7.11'], refs: ['MIT 12.742 session 15', 'Miller & Wheeler: primary production'],
          pic: 'Feed the sunlit layer with nitrate from below and ammonium from its own animals, and tag each with nitrogen-15 as Dugdale and Goering did in 1967. Read the share of growth that is new, and test over a year whether it equals the share that sinks away.' },
        { num: '8.8', kind: 'Method', name: 'Seeing chlorophyll from space', deps: ['ocean-2.6', 'ocean-8.3'], refs: ['Stewart ch. 6', 'Miller & Wheeler: primary production'],
          pic: 'Turn blue and green light at the satellite into chlorophyll with a simple ratio. Add haze, silt and dissolved brown matter and break the rule off a river mouth; then see why a chlorophyll map is not yet a production map.' },
        { num: '8.9', kind: 'Concept', name: 'The microbial loop', deps: ['ecol-7.2', 'ocean-8.2', 'mbio-6.5'], refs: ['Miller & Wheeler: marine microbes'], pic: 'Send 100 units of plant carbon through copepods, then let half leak out as dissolved matter. Add bacteria, flagellates and ciliates to recover it, then let viruses burst some of the bacteria, and count how much reaches a fish by each path.' },
        { num: '8.10', kind: 'Model', name: 'The NPZ model: nutrients, plants, grazers', deps: ['mathbio-3.9', 'ocean-8.4'], refs: ['Miller & Wheeler: ecosystem models'],
          pic: 'Wire three boxes with uptake, grazing and recycling and run a year. Change one grazing rule and turn a steady sea into bloom and bust, then try to match a real station with and without tuning.' },
        { num: '8.11', kind: 'Phenomenon', name: 'The great daily migration', deps: ['ocean-1.6', 'ocean-2.7'], refs: ['Miller & Wheeler: zooplankton'],
          pic: 'Read an echo-sounder record where a “false bottom” rises at dusk. Choose a depth hour by hour for a hungry krill with visual hunters about, compare your path with the echo, and repeat it during a full Moon or an eclipse.' },
        { num: '8.12', kind: 'Phenomenon', name: 'Harmful blooms and shellfish safety', deps: ['ocean-8.2', 'ocean-6.10'], refs: ['Segar ch. 16', 'Encyclopedia vol. 6'],
          pic: 'Watch an invented bay with cell counts, shellfish tests and reports from shore gatherers. Decide when to close and reopen the harvest, and compare costs of a false alarm and a late one; clear water can still mean unsafe mussels.' },
        { num: '8.13', kind: 'Paper', name: 'On Conditions for the Vernal Blooming of Phytoplankton', paper: { authors: 'H. U. Sverdrup', year: 1953, title: 'On Conditions for the Vernal Blooming of Phytoplankton', venue: 'ICES Journal of Marine Science 18 (3): 287–295', doi: '10.1093/icesjms/18.3.287' },
          introduces: ['ocean-8.4'], deps: ['ocean-8.3'], refs: [],
          pic: 'Lay mixed-layer depth and critical depth on one calendar, in the manner of the paper’s weather-ship figure. Mark the day they cross, compare it with the plankton counts, and test how far a different loss rate moves it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Life from reef to abyss',
      summary: String.raw`Larger life in the sea follows food, light and firm ground. Upwelling coasts feed most of the great fisheries, reefs build their own land, and springs on the deep floor support animals without sunlight. The deep was once declared lifeless, and each new sampling method has moved the known limits. Today warming and mining plans reach even places nobody has yet seen.`,
      items: [
        { num: '9.1', kind: 'Phenomenon', name: 'Rich coasts and blue deserts', deps: ['geo-4.4', 'ecol-7.8', 'ocean-8.2'], refs: ['Miller & Wheeler: food webs', 'Segar ch. 15'],
          pic: 'Give the open ocean, the shelf and an upwelling coast their area, plant growth, chain length and efficiency. Estimate the fish each can support and find which single number moves the answer most.' },
        { num: '9.2', kind: 'Phenomenon', name: 'Equal weight from bacteria to whales: the size spectrum', deps: ['ecol-1.5', 'ecol-7.2'], refs: ['Miller & Wheeler: food webs'],
          pic: 'Sort everything in a cube of sea by body mass and weigh each class on a log scale. The totals come out nearly level; remove the great whales or large fish and see where the line bends.' },
        { num: '9.3', kind: 'Hypothesis', name: 'Darwin’s atolls: islands that sink, reefs that grow', deps: ['geol-4.4', 'geol-3.9'], refs: ['Segar ch. 4', 'Segar ch. 15'],
          pic: 'Sink a volcano while coral grows upward and pass from fringing reef to barrier to atoll. Add ice-age falls of sea level that carve the top, then compare with drill cores from Enewetak and decide what Darwin’s sketch explains and what it lacks.' },
        { num: '9.4', kind: 'Method', name: 'Degree heating weeks and coral bleaching', deps: ['ocean-3.9', 'ocean-9.3'], refs: ['Segar ch. 16', 'Encyclopedia vol. 2'],
          pic: 'Add up heat above the usual summer maximum on a reef over twelve weeks. Set the alert, compare it with bleaching surveys, and find reefs that bleached early or held out; then ask what the index leaves out.' },
        { num: '9.5', kind: 'Hypothesis', name: 'The lifeless deep: Forbes’s mistaken zone', deps: ['ocean-1.6', 'ecol-8.3'], refs: ['Segar ch. 2'],
          pic: 'Dredge the Aegean as Edward Forbes did in the 1840s and extend the falling species count to zero near 550 metres. Then change the net, the place and the number of hauls, and find how a careful graph led to a wrong border.' },
        { num: '9.6', kind: 'Phenomenon', name: 'Vent communities: life without sunlight', deps: ['ocean-7.2', 'pchem-3.11', 'mbio-3.5'], refs: ['Segar ch. 15', 'Miller & Wheeler: vents and seeps'], pic: 'Mix hot vent fluid with cold sea water and find the narrow band where sulfide and oxygen meet. Place worms, mussels and shrimp in it, then shut the vent and see which can reach the next one; trace which ingredient still comes from sunlight.' },
        { num: '9.7', kind: 'Phenomenon', name: 'Whale falls: a feast that lasts for decades', deps: ['ocean-9.6', 'ocean-7.11'], refs: ['Miller & Wheeler: benthos'],
          pic: 'Order photographs and drawings of a carcass into stages of scavengers, worms and sulfide feeders. Compare one whale with the thin rain of food on the same patch of floor, and change whale numbers to stretch the distance between feasts.' },
        { num: '9.8', kind: 'Hypothesis', name: 'How deep can a fish live?', deps: ['ocean-1.5', 'physio-1.4'], refs: ['Encyclopedia vol. 2'],
          pic: 'Protect a protein from pressure by adding the stabiliser TMAO, and watch the fish become as salty as the sea near 8,200 metres. Compare the prediction with a fish filmed at 8,336 metres and two caught at 8,022 metres in 2022, and say what a deeper sighting would do to it.' },
        { num: '9.9', kind: 'Phenomenon', name: 'Mining plumes and metal nodules (contested)', deps: ['fluid-7.2', 'ocean-1.7'], refs: ['Encyclopedia vol. 6'],
          pic: 'Run an invented collector across a nodule field and follow the cloud of fine mud. Change grain size and current, map what is buried, and compare recovery times with tracks from old test sites; the value of the metals does not settle the question.' },
        { num: '9.10', kind: 'Paper', name: 'Submarine Thermal Springs on the Galápagos Rift', paper: { authors: 'John B. Corliss, Jack Dymond, Louis I. Gordon, John M. Edmond et al.', year: 1979, title: 'Submarine Thermal Springs on the Galápagos Rift', venue: 'Science 203 (4385): 1073–1083', doi: '10.1126/science.203.4385.1073' },
          introduces: ['ocean-7.2', 'ocean-9.6'], deps: ['geol-4.5'], refs: [],
          pic: 'Tow a camera and a thermometer over the rift and choose where to dive. Plot silica against temperature in the water samples, extend the mixing line to the hidden hot source, and compare your estimate with the paper’s.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Sea ice and polar seas',
      summary: String.raw`When the sea freezes it leaves most of its salt behind, and that changes both the ice and the water below. Ice thickens slowly by freezing and quickly by piling up, and it drifts with the wind. Open patches in winter act as ice factories, and warm water can melt glaciers from beneath. People who live on sea ice have detailed names and rules for it, and satellites and local observers see different things.`,
      items: [
        { num: '10.1', kind: 'Phenomenon', name: 'From grease to pancakes: how sea ice forms', deps: ['ocean-2.4'], refs: ['Talley: Arctic', 'Segar ch. 5'],
          pic: 'Freeze the same water calm, then with waves. Sort thin sections and photographs into frazil, grease, pancake and columnar ice, and say from the crystals what the weather was that day.' },
        { num: '10.2', kind: 'Law', name: 'Stefan’s law: ice slows its own growth', deps: ['pde-1.4', 'pchem-4.1'], refs: ['Encyclopedia vol. 3'],
          pic: 'Hold the air at a chosen frost and time each new ten centimetres. Thickness grows with the square root of freezing-degree days; lay snow on top and see a week of growth disappear.' },
        { num: '10.3', kind: 'Phenomenon', name: 'Brine: the salt that ice throws out', deps: ['ocean-10.1', 'pchem-6.8'], refs: ['Talley: Arctic', 'Encyclopedia vol. 3'],
          pic: 'Freeze salt water and follow the brine in its pockets and channels as the ice cools. Weigh the salt in ice and water, melt first-year and old ice, and find which one gives water fit to drink.' },
        { num: '10.4', kind: 'Law', name: 'Nansen’s rule: sea ice drifts at an angle to the wind', deps: ['geo-4.1', 'ocean-3.1'], refs: ['Stewart ch. 9'],
          pic: 'Plot wind and drift for days from the voyage of the Fram and measure speed and angle. Test the rule of two percent and 20 to 40 degrees to the right, predict the turn for Antarctic ice, then press the floes together and see the rule fail.' },
        { num: '10.5', kind: 'Method', name: 'Counting ice from space', deps: ['ocean-10.1', 'climate-6.8'], refs: ['Encyclopedia vol. 5'],
          pic: 'Turn microwave brightness into ice cover with a threshold you set. Add melt ponds, clouds and coast pixels, compute both area and extent from the same scene, and see why the two numbers must not be mixed.' },
        { num: '10.6', kind: 'Phenomenon', name: 'Polynyas: ice factories and oases', deps: ['ocean-10.2', 'ocean-10.3', 'ocean-3.2'], refs: ['Talley: Southern Ocean', 'Stewart ch. 13'],
          pic: 'Blow new ice away from an Antarctic coast all winter and count the ice made and the brine that sinks. Compare it with the North Water, or Pikialasorsuaq, kept open by an ice arch, and break the arch early.' },
        { num: '10.7', kind: 'Phenomenon', name: 'The ice pump under floating glaciers', deps: ['ocean-1.5', 'ocean-2.4'], refs: ['Talley: Southern Ocean', 'Encyclopedia vol. 3'],
          pic: 'Send shelf water into a cavity under an ice shelf. Pressure lowers the freezing point, so ice melts at depth and refreezes higher up; add slightly warmer deep water and compare the change with the same warming of the air.' },
        { num: '10.8', kind: 'Model', name: 'Where will the iceberg go?', deps: ['fluid-2.5', 'geo-2.1', 'ocean-10.4'], refs: ['Encyclopedia vol. 3'],
          pic: 'Choose size and keel for an iceberg off Newfoundland and add wind, current and rotation. Predict its place three days ahead, compare with tracks in the open International Ice Patrol archive, and draw an honest danger area.' },
        { num: '10.9', kind: 'Concept', name: 'Siku: sea ice in Inuit knowledge', deps: ['ocean-10.1', 'ocean-10.5'], refs: ['Krupnik et al.: siku atlas'],
          pic: 'Match published Inuktitut ice terms to photographs, safety and season with the published siku atlas made with Elders and hunters in Kinngait, Igloolik and Pangnirtung. Then place a satellite class beside each term and find the differences that matter to a hunter but not to the pixel; dialects differ and stay separate.' },
        { num: '10.10', kind: 'Paper', name: 'A time-dependent thermodynamic model of sea ice', paper: { authors: 'Gary A. Maykut and Norbert Untersteiner', year: 1971, title: 'Some results from a time-dependent thermodynamic model of sea ice', venue: 'Journal of Geophysical Research 76 (6): 1550–1575', doi: '10.1029/JC076i006p01550' },
          introduces: [], deps: ['ocean-10.2', 'ocean-3.2'], refs: [],
          pic: 'Run a slab of ice through many years until summer melt equals winter growth. Change ocean heat, snow and summer albedo in turn, find the settled thickness of about three metres, and make it vanish.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Watching the ocean',
      summary: String.raw`Every ocean map rests on a small number of measurements, taken with tools that have habits of their own. Lead lines, bottles, floats, satellites and microphones each see one part of the sea and miss another. The chapter lets you work with real errors: a sinking rope that bows, a bucket that cools, a satellite that returns at the wrong time. Near the end comes sound, which reveals whales, ships and cracking ice far beyond sight.`,
      items: [
        { num: '11.1', kind: 'Method', name: 'Measuring depth: from lead line to multibeam', deps: ['ocean-2.7', 'ocean-1.4'], refs: ['Stewart ch. 3'],
          pic: 'Sound a seamount with a rope that bows in the current, a single echo and a fan of beams. Correct each for its own error, compare the time spent, and see which peak a single beam would have put in the wrong place.' },
        { num: '11.2', kind: 'Invention', name: 'Bottles that close at depth: Nansen to CTD', deps: ['ocean-2.2', 'ocean-1.5'], refs: ['Stewart ch. 6', 'Talley: S16'],
          pic: 'Choose depths for twelve bottles, send the messenger weight down the wire and join the dots. Then lower a continuous probe at the same place, count the layers you missed, and use your bottles to correct its drift.' },
        { num: '11.3', kind: 'Method', name: 'Drifters and lost bath toys', deps: ['fluid-1.4', 'ocean-5.5'], refs: ['Stewart ch. 10'],
          pic: 'Release drifters with and without a drogue and see wind pull them apart. Then find the likely start of beached bath toys lost in the North Pacific in 1992, using open drifter tracks and an error cloud instead of one line.' },
        { num: '11.4', kind: 'Phenomenon', name: 'Garbage patches and the missing plastic', deps: ['ocean-11.3', 'geo-9.1', 'ocean-5.5'], refs: ['Segar ch. 16', 'Encyclopedia vol. 6'],
          pic: 'Drop floating pieces along coasts and let gyres collect them. Compare the weight found with the weight supplied, then add beaching, sinking and breaking up, and test which sink could hide most of it.' },
        { num: '11.5', kind: 'Invention', name: 'Argo floats', deps: ['fluid-2.5', 'ocean-11.2'], refs: ['Stewart ch. 10', 'Talley: S16'],
          pic: 'Adjust a float’s volume by a cupful to sink, park and rise. Launch a hundred, download real Argo profiles, and see which seas stay empty because of ice, shallow water or permission.' },
        { num: '11.6', kind: 'Method', name: 'Currents from sea-surface height', deps: ['geo-3.1', 'geog-1.8'], refs: ['Stewart ch. 10'],
          pic: 'Subtract the geoid and the tide from a satellite’s radar height until a hill of one metre remains. Draw the current around it, and add a few centimetres of error to see which eddies survive.' },
        { num: '11.7', kind: 'Phenomenon', name: 'Aliased tides: seeing 12 hours as 62 days', deps: ['sig-7.5', 'ocean-6.1', 'ocean-11.6'], refs: ['Stewart ch. 16', 'Stewart ch. 17'],
          pic: 'Visit the same spot every 9.916 days, as TOPEX/Poseidon did, and join the dots. The twice-daily Moon tide looks like a slow wave of 62 days; choose another repeat time and find one that would freeze the solar tide altogether.' },
        { num: '11.8', kind: 'Method', name: 'Buckets, engine rooms and a false jump in 1945', deps: ['climate-9.1', 'ocean-3.2'], refs: ['Stewart ch. 6'],
          pic: 'Haul up canvas, wooden and insulated buckets on a windy deck and time their cooling. Mix them with warm engine-room readings as national fleets came and went, and remove a step from the global record without erasing real change.' },
        { num: '11.9', kind: 'Event', name: 'HMS Challenger meets Argo', deps: ['ocean-11.5', 'ocean-2.5'], refs: ['Stewart ch. 2', 'Talley: S1'],
          pic: 'Pair the digitised temperatures of the 1872–76 voyage (NOAA NCEI) with modern values at the same places. Correct for pressure on the thermometers and slack in the line, and see how firmly you can claim warming at 500 metres and at 2,000.' },
        { num: '11.10', kind: 'Method', name: 'Listening in the sea: whales, ships and ice', deps: ['ocean-2.8', 'sig-8.13'], refs: ['Encyclopedia vol. 5'],
          pic: 'Label calls, ship noise, rain and cracking ice on open hydrophone spectrograms. Raise the ship noise until two fin whales can no longer hear each other, then slow the ships and measure what is gained.' },
        { num: '11.11', kind: 'Paper', name: 'Global Sea Floor Topography from Satellite Altimetry', paper: { authors: 'Walter H. F. Smith and David T. Sandwell', year: 1997, title: 'Global Sea Floor Topography from Satellite Altimetry and Ship Depth Soundings', venue: 'Science 277 (5334): 1956–1962', doi: '10.1126/science.277.5334.1956' },
          introduces: [], deps: ['ocean-11.6', 'geol-5.1', 'ocean-11.1'], refs: ['Stewart ch. 3'],
          pic: 'Hide a seamount under water and read the bump it pulls up in the surface. Predict its height from gravity, fix the result with a few ship soundings, then bury it in sediment and see the method miss it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Voyagers and explorers',
      summary: String.raw`People crossed oceans long before they had charts of them. Navigators in the Pacific and the Indian Ocean read stars, swells, birds and seasons, and many of these skills are taught and sailed today. The chapter uses published accounts by or with the navigators themselves, and it notes where knowledge is held by families and not for display. Later sailors pooled logbooks to map winds, and divers finally reached the greatest depth.`,
      items: [
        { num: '12.1', kind: 'Invention', name: 'Outriggers and double hulls', deps: ['fluid-2.6'], refs: ['Lewis: canoes'],
          pic: 'Load a narrow hull and tilt it with the wind. Add an outrigger to windward, one to leeward, or a second hull, and compare speed, weight and the angle of capsize; then turn back without swapping the ends and find why shunting was invented.' },
        { num: '12.2', kind: 'Method', name: 'The star compass', deps: ['geog-2.4'], refs: ['Lewis: star path steering'],
          pic: 'Steer through a night by the stars that rise and set over one point of the horizon, changing guide star as each climbs too high. Use the published Hawaiian star compass of Nainoa Thompson and a Carolinian one, and see how cloud or a change of latitude shifts your heading.' },
        { num: '12.3', kind: 'Concept', name: 'Etak: the island that moves', deps: ['ocean-12.2', 'geog-2.3'], refs: ['Lewis: etak'],
          pic: 'Keep the canoe still and let a reference island slide backwards under the stars, as described by navigators of Puluwat. Count the segments of your voyage, then draw the same trip on a chart and state what each view makes easy.' },
        { num: '12.4', kind: 'Method', name: 'Reading swells: Marshallese stick charts', deps: ['ocean-5.6', 'waves-4.6'], refs: ['Lewis: swells', 'Encyclopedia vol. 3'],
          pic: 'Bend two swells around an island and feel the crossing pattern with a tilting canoe, eyes closed. Compare it with a teaching chart, a mattang, held by the Library of Congress; charts were studied ashore, each was fully known only to its maker, and the match with wave physics is only partial.' },
        { num: '12.5', kind: 'Method', name: 'Widening the target: birds, clouds and reef light', deps: ['ocean-12.2', 'geog-2.3'], refs: ['Lewis: expanded target'],
          pic: 'Aim at a low atoll with a heading error you set. Add homing terns, a cloud that stands still and a green glow, and count hits; then screen a whole island chain and find how much a navigator may be wrong and still arrive.' },
        { num: '12.6', kind: 'Hypothesis', name: 'Drift or design? Settling Remote Oceania', deps: ['ocean-12.1', 'ocean-12.5', 'ocean-11.3'], refs: ['Lewis: introduction'], pic: 'Launch a thousand canoes that only drift, then crews that steer, wait for westerly winds or search upwind so that they can turn back safely. See which islands are never reached by chance, and compare the routes with archaeological dates; origin stories and voyaging chants are shown as evidence of their own kind.' },
        { num: '12.7', kind: 'Hypothesis', name: 'Tupaia’s chart, read three ways (contested)', deps: ['ocean-12.3', 'geog-2.2'], refs: ['Lewis: Tupaia'],
          pic: 'Lay the 1769–70 chart by the Raʻiātean navigator Tupaia over a modern map: as a failed European map, as island directions seen from a centre, or as routes with noon marking north. Score each reading on the same islands and note which names the scholars still dispute.' },
        { num: '12.8', kind: 'Invention', name: 'The kamal and latitude in fingers', deps: ['geog-2.4', 'ocean-12.2'], refs: ['Tibbetts'],
          pic: 'Hold a wooden card on a knotted cord against the Pole Star and sail along its height to Calicut or Malindi. Use finger-widths as in the works of Ahmad ibn Majid, find what goes wrong south of the equator, and switch to other star pairs.' },
        { num: '12.9', kind: 'Method', name: 'Counting sailing days from Nayruz', deps: ['ocean-4.7', 'geo-8.7', 'hist-4.3'], refs: ['Stewart ch. 2', 'Talley: Indian Ocean'], pic: 'The Islamic lunar year slips about eleven days against the monsoon each solar year, so navigators such as Sulaiman al-Mahri counted sailing dates in days from Nayruz, the start of a 365-day year. Turn published day numbers into dates, find which departures from Aden or Gujarat catch the wind, and see how the missing quarter day shifts the count by about 25 days in a century.' },
        { num: '12.10', kind: 'Method', name: 'Following the Mao Kun chart', deps: ['ocean-12.8', 'tech-5.3'], refs: ['Mulder'],
          pic: 'Sail one leg from the chart printed in the Wubei Zhi (compiled 1621, open scans at the Library of Congress) with compass points, watches and star heights. Plot it on a modern map, find where the strip chart bends north, and test it as a route list and not as a picture.' },
        { num: '12.11', kind: 'Method', name: 'The long way home: volta do mar and the galleons', deps: ['geo-9.1', 'geo-8.5'], refs: ['Stewart ch. 2'],
          pic: 'Try to sail straight back from West Africa to Portugal, or from Manila to Acapulco, against the trade winds. Then swing north into the westerlies as Portuguese crews and, in 1565, Urdaneta did, and find how far north pays; the same loops carried conquest and enslaved people.' },
        { num: '12.12', kind: 'Method', name: 'Maury’s charts: weather from a thousand logbooks', deps: ['ocean-12.11'], refs: ['Stewart ch. 2'],
          pic: 'Copy wind entries from digitised ship logs into map squares and choose a faster route to the equator. Add more ships until the choice stops changing, and see how popular tracks leave the rest of the ocean blank.' },
        { num: '12.13', kind: 'Invention', name: 'Reaching the deepest place', deps: ['fluid-2.5', 'ocean-1.5'], refs: ['Encyclopedia vol. 5'],
          pic: 'Design a dive to the Challenger Deep: wall thickness, floating petrol and iron ballast, as on the Trieste in 1960. Sink too light, too heavy or with ballast that will not drop, then compare with a modern foam-filled craft and an uncrewed one.' },
        { num: '12.14', kind: 'Paper', name: 'Voyaging Canoes and the Settlement of Polynesia', paper: { authors: 'Ben R. Finney', year: 1977, title: 'Voyaging Canoes and the Settlement of Polynesia', venue: 'Science 196 (4296): 1277–1285', doi: '10.1126/science.196.4296.1277' },
          introduces: [], deps: ['ocean-12.6', 'ocean-12.1'], refs: ['Lewis: Hōkūleʻa'],
          pic: 'Use the canoe’s measured speed at each wind angle to sail from Hawaiʻi to Tahiti, as Hōkūleʻa did in 1976 with the Satawalese navigator Mau Piailug. The trials gave about 75 degrees off the wind; worsen that angle step by step and find when the crossing becomes impossible.' },
      ],
    },
  ],
};
