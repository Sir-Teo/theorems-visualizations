// Syllabus — Plant Biology (curated course; see collection.js for references)
//
// Sources consulted (research pass, December 2026):
//   Textbooks
//   - Taiz, Zeiger, Møller & Murphy, Plant Physiology and Development, 6e (2015) — full table of contents, 24 chapters
//     (3 Water and plant cells; 4 Water balance; 5 Mineral nutrition; 6 Solute transport; 7–9 Photosynthesis; 10 Stomatal
//     biology; 11 Phloem; 12 Respiration; 13 Assimilation; 14 Cell walls; 15 Signals; 16 Sunlight; 17 Embryogenesis;
//     18 Dormancy and germination; 19 Vegetative growth; 20 Flowering; 21 Gametophytes, seeds, fruits; 22 Senescence;
//     23 Biotic interactions; 24 Abiotic stress): https://www.cicy.mx/sitios/sib/doctoelectronico/9958.pdf
//   - Ha, Morrow & Algiers, Botany (open, LibreTexts) — parts 2 Biodiversity, 3 Plant structure, 4 Physiology and regulation,
//     5 Ecology and conservation, read at section level (cited as “HMA”):
//     https://bio.libretexts.org/Bookshelves/Botany/Botany_(Ha_Morrow_and_Algiers)
//   - Clark, Douglas & Choi, Biology 2e (OpenStax, open) — ch. 8 Photosynthesis, 25–26 plant diversity, 30–32 form, nutrition,
//     reproduction: https://openstax.org/books/biology-2e/pages/30-introduction
//   - Evert & Eichhorn, Raven Biology of Plants, 8e — chapter list on the publisher’s page (32 chapters; ch. 6 Respiration,
//     12 Systematics, 16–20 plant groups, 29 Nutrition and soils): https://store.macmillanlearning.com/us/product/Raven-Biology-of-Plants/p/1429219610
//   - Balick & Cox, Plants, People, and Culture, 2e (2021) — publisher’s description only; cited at book level:
//     https://www.routledge.com/Plants-People-and-Culture-The-Science-of-Ethnobotany/Balick-Cox/p/book/9780815345909
//   - Briggs, Inanimate Life (open): the publisher’s site refused access (HTTP 403), so it was not used.
//   University courses
//   - York University (Canada), BIOL 2010 Plant Biology: https://www.yorku.ca/plants/syllabus.html
//   - UC Berkeley, Biology 1B, Plant Biology lectures (Fall 2018): https://ib.berkeley.edu/courses/bio1b/plantbiofall18/plantbiof18.html
//   - University of Oregon, Bi 359 Plant Biology (2023): https://blogs.uoregon.edu/biocourses/files/2023/08/Bi-359-U23.pdf
//   - University of Vermont, PBIO 006 The Green World (2021), for plants and people:
//     https://www.uvm.edu/~cparis/PBIO_006_Syllabus_for_2021.pdf
//   - Table of contents of Singh & Islam (eds), Introduction to Ethnobotany (naming by language communities, ethics):
//     https://content.ub.hu-berlin.de/monographs/toc/ethnologie/BV047139099.pdf
//
//   Second pass (independent check), compared with sources not used for the first draft:
//   - Mauseth, Botany: An Introduction to Plant Biology, contents: https://catdir.loc.gov/catdir/toc/ecip085/2007047368.html
//   - Ohio State MOLGEN 3436 plant physiology schedule (nitrogen assimilation, photo-protection, senescence):
//     https://bpb-us-w2.wpmucdn.com/u.osu.edu/dist/f/45515/files/2021/08/Syllabus-MOLGEN3436-Fal-2020.pdf
//   - Raven 8e contents (above). Added: respiration (4.12), nitrogen assimilation (5.12), germination (9.13).
//   Removed: Hallé–Oldeman tree models (specialist); domestication traits (planned in the agriculture collection, 5.1).
//
// Gaps filled after the comparison: the leaf’s energy balance, the leaf economics spectrum, vein networks, vulnerability
//   to cavitation, the small-pores paradox, starch budgeting at night, cluster roots, parasitic, carnivorous and
//   metal-storing plants, masting, seed longevity, herbarium records, folk classification, benefit sharing.
// Handed to other collections (used in deps where they are already written): Fibonacci spirals (art-10.5, 10.6), Mendel’s
//   peas (popgen-1.17), self-thinning, succession, Janzen–Connell and nutrient cycles (ecol), tree-ring dating and centres of
//   domestication (bighist, tech), seed-dispersal fronts (mathbio-8.16), allometric scaling (ecol-1.4 to 1.6).
// Deliberate omissions: the Z-scheme, the Calvin–Benson cycle and other enzyme-level pathways (biochemistry collection); cell organelles
//   and genome editing (cell biology); plant embryo patterning and the ABC model as a genetic system (genetics and development; the
//   landmark paper of 1991 stays here); bacteria, fungi and algae in their
//   own right (microbes); soil physics (water and soils); agronomy, breeding, weeds, crop disease (agriculture); fibres and
//   dyes (craft). Poisonous and psychoactive plants are treated only as defence chemistry: no doses, preparations or
//   identification for use. Knowledge that a community asks to keep restricted is not reproduced.
//
// Landmark papers: DOIs, volumes and pages were checked against Crossref (api.crossref.org). Works without a DOI: Went 1928
//   against its record on natuurtijdschriften.nl; Garner & Allard 1920 against
//   the volume contents on archive.org (journalofagricul18unit) and WorldCat (pp. 553–606).
//   Works named only in refs (Bar-On 2018, Lande & Schemske 1985, Choat 2012, Koch 2004, Feild 2011, Ollerton 2009, Karst 2023, Veller 2015, Givnish 1984,
//   Kiers 2003, Coley 1985, Edwards 2007, Aono & Kazui 2008, Markel 2020, Puttick 2018 and others) were looked up there too.
// Considered and dropped to keep the size in hand: leaf-margin climate estimates, Leonardo’s branching rule, hydraulic lift, root
//   foraging, thigmomorphogenesis, inflorescence architecture, anachronistic fruits, life-form spectra, city-tree cooling.
export default {
  collection: 'plant',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'The plant body',
      summary: String.raw`A plant is built from few parts, repeated many times. Roots, stems and leaves can take on surprising disguises, but position and anatomy give them away. Growth comes from small zones that stay young for the whole life of the plant. Simple growth rules, together with wind and weight, go a long way towards explaining the shapes of trees.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'What counts as a plant?', deps: ['bighist-3.5'], refs: ['HMA §2.5', 'OpenStax §25.1'],
          pic: 'Sort twelve living things — kelp, moss, mushroom, duckweed, a leafless dodder, a cyanobacterium — first by looks and then by traits such as chloroplasts, cell walls and protected embryos. Each wrong pile shows which trait misled you.' },
        { num: '1.2', kind: 'Phenomenon', name: 'Most of the living world by weight is plants', deps: ['plant-1.1'], refs: ['Bar-On et al. 2018'],
          pic: 'Guess how the carbon in living things is shared among plants, animals, fungi and microbes, then compare with the published estimates of Bar-On, Phillips and Milo (2018). Switch wood off and on, and widen the error bars, to see which rankings survive.' },
        { num: '1.3', kind: 'Concept', name: 'Organs in disguise: root, stem or leaf?', deps: ['plant-1.1'], refs: ['HMA §3.2.4', 'HMA §3.4.3'],
          pic: 'Search a potato, an onion, a cactus pad, a ginger rhizome, a carrot and a pea tendril for nodes, buds and scars, and decide which organ each one is. A rule you build from position beats a rule built from shape.' },
        { num: '1.4', kind: 'Concept', name: 'Three tissue systems', deps: ['plant-1.3'], refs: ['HMA §3.1.3', 'OpenStax §30.1'],
          pic: 'Paint the skin, plumbing and packing tissue on cross-sections of an unknown stem, root and leaf. The arrangement of the bundles then lets you tell root from stem and grass from bean.' },
        { num: '1.5', kind: 'Concept', name: 'Cell walls as building material', deps: ['plant-1.4', 'solid-6.5'], refs: ['HMA §3.1.2', 'Taiz ch. 14'],
          pic: 'Place a fixed amount of thick-walled tissue anywhere in a stem or a root and then bend it or pull it. Material at the rim stiffens a stem in wind, while a central cord suits a root under tension.' },
        { num: '1.6', kind: 'Concept', name: 'Meristems: always growing at the tips', deps: ['plant-1.4'], refs: ['Taiz ch. 19', 'OpenStax §30.2'],
          pic: 'Cut a growing shoot above, at or below its tip, or mark it with ink dots, and predict where new length appears. Compare the open-ended plant with an animal that stops at a fixed number of parts.' },
        { num: '1.7', kind: 'Phenomenon', name: 'Wood: how a stem grows wider', deps: ['plant-1.6'], refs: ['HMA §3.3.3', 'OpenStax §30.2'],
          pic: 'Hammer a virtual nail at chest height and let the tree grow for thirty years: decide whether it moves up or is swallowed. Then turn off the cambium and find out how a palm still reaches twenty metres.' },
        { num: '1.8', kind: 'Model', name: 'Rewriting rules that grow a plant (L-systems)', deps: ['plant-1.6', 'art-11.11'], refs: ['Lindenmayer 1968'],
          pic: 'Edit a one-line replacement rule and a branching angle, and grow a fern, a bush or a weed. Try to match a target photograph, and find the smallest change of rule that turns it into something no plant could be.' },
        { num: '1.9', kind: 'Model', name: 'How tall can a trunk stand before it buckles?', deps: ['plant-1.7', 'solid-10.2'], refs: ['McMahon 1973'],
          pic: 'Raise a trunk of given width and wood until it topples under its own weight. Plot real record trees on the same log–log axes and read off how much safety margin they keep.' },
        { num: '1.10', kind: 'Paper', name: 'Mathematical models for cellular interactions',
          paper: { authors: 'Aristid Lindenmayer', year: 1968, title: 'Mathematical models for cellular interactions in development I. Filaments with one-sided inputs', venue: 'Journal of Theoretical Biology 18 (3): 280–299', doi: '10.1016/0022-5193(68)90079-9' },
          introduces: ['plant-1.8'], deps: ['plant-1.6'], refs: [],
          pic: 'Step a filament of cells through the paper’s kind of rule, in which each cell looks only at its own state and the neighbour on one side, and one state splits in two. Change one table entry and see a steady growing tip, regular bands or disorder.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Leaves and their pores',
      summary: String.raw`A leaf has to catch light and let carbon dioxide in without cooking or drying out. Its size, angle, thickness and veins are all answers to that problem. Tiny pores open and close to balance the carbon gained against the water lost. Old leaves in herbaria keep a record of how that balance has changed.`,
      items: [
        { num: '2.1', kind: 'Model', name: 'Light through a canopy', deps: ['waves-4.15', 'plant-1.3'], refs: ['Taiz ch. 9'],
          pic: 'Stack layers of leaves and tilt them from flat to upright: light fades with depth, and the best angle depends on how many layers there are. Find the number of layers at which the lowest leaves cost more than they earn.' },
        { num: '2.2', kind: 'Model', name: 'The energy balance of a leaf', deps: ['climate-1.2', 'geo-1.5'], refs: ['Taiz ch. 9'],
          pic: 'Set sun, wind, humidity and leaf width, and find the leaf’s temperature. Discover when a large leaf overheats at noon, why it may frost on a clear night, and how small leaves or evaporation rescue it.' },
        { num: '2.3', kind: 'Phenomenon', name: 'Sun leaves and shade leaves on one tree', deps: ['plant-2.1'], refs: ['HMA §3.4.2', 'Taiz ch. 9'],
          pic: 'Compare sections and light curves of two leaves from the same crown, and decide which grew on top. Swap them and count the carbon each loses in the wrong place.' },
        { num: '2.4', kind: 'Concept', name: 'The leaf economics spectrum', deps: ['plant-2.3', 'ecol-1.4'], refs: ['Wright et al. 2004'],
          pic: 'Place leaves on a scale from cheap and fast to costly and lasting by setting thickness and lifespan. Then hunt in the open GLOPNET table for a leaf that is both long-lived and fast, and see how empty that corner is.' },
        { num: '2.5', kind: 'Phenomenon', name: 'Leaf veins: branching trees or loops?', deps: ['plant-1.4', 'circ-2.4'], refs: ['Katifori et al. 2010'],
          pic: 'Draw a vein network with a fixed budget, then let a caterpillar bite it anywhere. A pure tree is cheapest until the first bite; add loops and find the cheapest network that keeps every patch supplied.' },
        { num: '2.6', kind: 'Hypothesis', name: 'Why do leaves turn red in autumn? (contested)', deps: ['plant-1.4'], refs: ['Taiz ch. 22'],
          pic: 'Fade the chlorophyll and add red pigment to a leaf and see which colours were hidden and which were newly made. Then weigh evidence for sunscreen against evidence for a warning to insects, card by card.' },
        { num: '2.7', kind: 'Concept', name: 'The bargain of the stomata: carbon for water', deps: ['thermo-7.6', 'plant-2.2'], refs: ['HMA §4.5.1.2', 'Taiz ch. 4'],
          pic: 'Open the pores and watch carbon dioxide molecules enter and water molecules leave. Work out how many hundred waters are paid per carbon, then make the air drier and see the price rise.' },
        { num: '2.8', kind: 'Phenomenon', name: 'How guard cells open a pore', deps: ['physio-1.4', 'plant-1.5'], refs: ['HMA §4.5.1.2.2', 'Taiz ch. 10'],
          pic: 'Pump potassium into two guard cells and let water follow. Change the thickness of the inner wall or the direction of the wall fibres until swelling closes the pore instead of opening it.' },
        { num: '2.9', kind: 'Paradox', name: 'Tiny pores, huge leak: the stomatal paradox', deps: ['plant-2.7'], refs: ['Brown & Escombe 1900'],
          pic: 'Pierce a cover over a wet surface with one large hole or many small ones of equal total area, and compare evaporation. Spread the holes until each has its own dome of vapour, then crowd them until the gain vanishes.' },
        { num: '2.10', kind: 'Model', name: 'When should a leaf close its pores?', deps: ['plant-2.7', 'opt-1.9'], refs: ['Medlyn et al. 2011', 'Taiz ch. 10'],
          pic: 'Schedule pore opening through a hot day with a fixed ration of water and try to beat the optimum. The best plan often takes a midday break, and dry-air species pay a different price from wet-forest species.' },
        { num: '2.11', kind: 'Paper', name: 'Stomatal numbers are sensitive to increases in CO₂',
          paper: { authors: 'F. I. Woodward', year: 1987, title: 'Stomatal numbers are sensitive to increases in CO2 from pre-industrial levels', venue: 'Nature 327 (6123): 617–618', doi: '10.1038/327617a0' },
          introduces: [], deps: ['plant-2.7', 'climate-7.10'], refs: [],
          pic: 'Count pores on drawn leaf prints from herbarium sheets of different dates and plot them against carbon dioxide. Test how many leaves, and which spot on the leaf, you need before the trend can be trusted.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Water and sap on the move',
      summary: String.raw`Water climbs a hundred-metre tree without a pump or any beating heart. It is pulled up from the leaves in thin threads that are under tension and can snap. Sugar travels another way, pushed under pressure from where it is made to where it is used. The chapter follows both streams, and the ways in which drought can break them.`,
      items: [
        { num: '3.1', kind: 'Definition', name: 'Water potential', deps: ['physio-1.4', 'thermo-4.12'], refs: ['HMA §4.5.1.1', 'Taiz ch. 3'],
          pic: 'Join two cells and set their solutes and pressures: water moves towards the lower total, sometimes into the cell with less salt. Predict the direction in five cases before the valve opens.' },
        { num: '3.2', kind: 'Phenomenon', name: 'Turgor, wilting and the shrinking cell', deps: ['plant-3.1'], refs: ['Taiz ch. 3', 'HMA §4.5.1.1'],
          pic: 'Soak potato strips in sugar solutions of different strength and plot the change of mass to find the strength at which nothing happens. Go stronger until the membrane leaves the wall, and see what a wilted leaf has lost.' },
        { num: '3.3', kind: 'Model', name: 'From soil to air: a chain of resistances', deps: ['plant-3.1', 'circ-2.3', 'hydro-5.1'], refs: ['Taiz ch. 4'], pic: 'Set the resistance of soil, root, stem and leaf pore and read the water potential at each step. Find which link controls the flow at noon in wet soil, and which one takes over as the soil dries.' },
        { num: '3.4', kind: 'Hypothesis', name: 'Cohesion and tension lift the sap', deps: ['plant-3.3', 'pchem-4.13'], refs: ['HMA §4.5.1.3', 'Taiz ch. 4'],
          pic: 'Test suction from a pump, capillary rise, root pressure and evaporative pull against a thirty-metre tree. Three of them fall short by a number you can compute, and the last needs water that can be stretched.' },
        { num: '3.5', kind: 'Concept', name: 'Pipes of wood: vessels and tracheids', deps: ['plant-1.7', 'fluid-6.8'], refs: ['Taiz ch. 4', 'HMA §3.1.3'],
          pic: 'Fill the same area of wood with many narrow tubes or a few wide ones and compare the flow. Then decide which tree, a ring-porous oak or a pine, each microscope section belongs to.' },
        { num: '3.6', kind: 'Phenomenon', name: 'Air bubbles and drought: cavitation', deps: ['plant-3.4', 'plant-3.5'], refs: ['Taiz ch. 4', 'Choat et al. 2012'],
          pic: 'Dry a branch step by step and listen for clicks as pipes fill with air. Draw the vulnerability curve, find the point of no return, and compare the safety margins published by Choat and colleagues (2012) for forests of wet and dry regions.' },
        { num: '3.7', kind: 'Hypothesis', name: 'What limits the height of the tallest trees?', deps: ['plant-3.4', 'plant-1.9'], refs: ['Koch et al. 2004'],
          pic: 'Climb a coast redwood and record leaf size, water tension and photosynthesis at each height. Extrapolate to zero gain, vary your line within its error, and compare the limits set by water, by buckling and by the living record.' },
        { num: '3.8', kind: 'Model', name: 'Pressure flow in the phloem', deps: ['plant-3.1', 'fluid-6.8'], refs: ['HMA §4.5.2', 'Taiz ch. 11'],
          pic: 'Load sugar at a leaf and unload it at a root or a fruit, and pressure drives the sap between them. Reverse the flow by turning a tuber from a store into a source, and let a drawn aphid report the pressure.' },
        { num: '3.9', kind: 'Phenomenon', name: 'The drought alarm: abscisic acid', deps: ['plant-2.8', 'plant-3.3'], refs: ['HMA §4.4.4', 'Taiz ch. 24'],
          pic: 'Dry one half of a split root system while the other half stays wet, and see the pores close although the leaves are not short of water. Graft tomato mutants that wilt too easily onto normal roots and shoots to find where the hormone is needed.' },
        { num: '3.10', kind: 'Paper', name: 'Vegetable Staticks',
          paper: { authors: 'Stephen Hales', year: 1727, title: 'Vegetable Staticks', venue: 'London: W. and J. Innys and T. Woodward', doi: '10.5962/bhl.title.61005' },
          introduces: [], deps: [], refs: [],
          pic: 'Repeat Hales’s weighings of a potted sunflower, sealed except for its leaves, by day and by night. Convert his loss of weight into water per leaf area, and check whether root pressure could have supplied it.' },
        { num: '3.11', kind: 'Paper', name: 'On the ascent of sap',
          paper: { authors: 'Henry H. Dixon and John Joly', year: 1895, title: 'On the ascent of sap', venue: 'Philosophical Transactions of the Royal Society of London B 186: 563–576', doi: '10.1098/rstb.1895.0012' },
          introduces: ['plant-3.4'], deps: ['plant-3.10'], refs: [],
          pic: 'Pull on a sealed column of water until it breaks, with and without dissolved air and with a wettable or greasy wall. Compare the tension reached with the one a tall tree needs, which is the core of the authors’ case.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Living on light',
      summary: String.raw`Plants make their bodies mostly from air and water, and the energy comes from light. The key enzyme is slow and sometimes grabs oxygen by mistake, and every living part must be paid for by breathing. Two groups of plants found ways round that, one by separating the steps in space and the other in time. Curves of light, temperature and carbon dioxide show where each way pays.`,
      items: [
        { num: '4.1', kind: 'Concept', name: 'Where does a tree’s weight come from?', deps: ['plant-2.7'], refs: ['HMA §4.1.4', 'OpenStax §8.1'],
          pic: 'Bet on soil, water or air, then follow Van Helmont’s willow for five years and weigh pot and tree. Label one source at a time with a tracer to find the part his balance could not show him.' },
        { num: '4.2', kind: 'Paper', name: 'Experiments upon Vegetables',
          paper: { authors: 'Jan Ingenhousz', year: 1779, title: 'Experiments upon Vegetables, Discovering Their Great Power of Purifying the Common Air in the Sun-shine', venue: 'London: P. Elmsly and H. Payne', doi: '10.5962/bhl.title.60931' },
          introduces: [], deps: ['plant-4.1'], refs: [],
          pic: 'Put leaves, stems, roots and flowers under water in sun, in shade and in a warm dark place, and collect the gas. Design the control that separates light from warmth, as Ingenhousz had to.' },
        { num: '4.3', kind: 'Method', name: 'Which colours feed a plant? Action spectra', deps: ['waves-4.15', 'plant-4.1'], refs: ['HMA §4.1.5', 'Taiz ch. 7'],
          pic: 'Shine a tiny spectrum along an algal thread and watch oxygen-loving bacteria gather, as Engelmann did. Compare their crowd with the absorption curve of chlorophyll and find how much work green light still does in a thick leaf.' },
        { num: '4.4', kind: 'Model', name: 'Light curves and the break-even point', deps: ['plant-4.1', 'plant-2.3'], refs: ['Taiz ch. 9'],
          pic: 'Dim the light until a leaf only just pays for its own breathing, then brighten it until more light brings nothing. Choose a houseplant for a dark corner by comparing measured-style curves of fern, bean and maize.' },
        { num: '4.5', kind: 'Phenomenon', name: 'Rubisco’s costly mistake: photorespiration', deps: ['kin-6.5', 'biochem-11.12'], refs: ['HMA §4.1.7', 'Taiz ch. 8'], pic: 'Measure a leaf’s net gain of carbon in ordinary air and again in air with very little oxygen: the gap is the price of the enzyme’s mistake. Raise the temperature to 40 °C and then the carbon dioxide, and find when the price is highest and when it nearly vanishes.' },
        { num: '4.6', kind: 'Paper', name: 'A biochemical model of photosynthesis in C3 leaves',
          paper: { authors: 'G. D. Farquhar, S. von Caemmerer and J. A. Berry', year: 1980, title: 'A biochemical model of photosynthetic CO2 assimilation in leaves of C3 species', venue: 'Planta 149 (1): 78–90', doi: '10.1007/BF00386231' },
          introduces: [], deps: ['plant-4.4', 'plant-4.5', 'kin-6.2'], refs: [],
          pic: 'Fit the paper’s two limits, enzyme supply and electron supply, to a leaf’s response to carbon dioxide. Find the kink where one takes over from the other and predict what warming does to it.' },
        { num: '4.7', kind: 'Concept', name: 'C4 leaves: a carbon pump in two rooms', deps: ['plant-4.5', 'plant-1.4', 'biochem-11.14'], refs: ['HMA §4.1.7', 'Taiz ch. 8'], pic: 'Move the enzyme into an inner ring of cells and pay energy to pump carbon in. Make the wall between the rooms leakier until the pump no longer pays, and sort maize, wheat, sugar cane and rice by their leaf sections.' },
        { num: '4.8', kind: 'Concept', name: 'CAM: opening the pores at night', deps: ['plant-4.5', 'plant-2.10'], refs: ['HMA §4.1.7', 'Taiz ch. 8'],
          pic: 'Choose when a desert plant opens its pores and how big its acid store is, then compare water lost per gram of sugar. Read an acid meter at dawn and at dusk to pick the CAM plants out of an agave, a pineapple, a bean and an epiphytic orchid.' },
        { num: '4.9', kind: 'Model', name: 'Where C4 beats C3: a map in heat and CO₂', deps: ['plant-4.7', 'plant-4.4'], refs: ['Ehleringer et al. 1997', 'Taiz ch. 9'],
          pic: 'Set growing-season temperature and carbon dioxide and see which light-use efficiency wins. Predict the grasses of the Serengeti, the Pampas and the steppe, then slide back to ice-age air and watch the boundary move.' },
        { num: '4.10', kind: 'Method', name: 'The faint red glow of a working leaf', deps: ['plant-4.4', 'plant-4.3'], refs: ['Taiz ch. 7'],
          pic: 'Switch the light on after darkness and follow the leaf’s fluorescence as it jumps and fades. Tell a stressed leaf from a healthy one, then scale up to open satellite maps in which croplands glow in season.' },
        { num: '4.11', kind: 'Model', name: 'Making the starch last until dawn', deps: ['plant-4.4'], refs: ['Taiz ch. 9'],
          pic: 'Pick a rate for burning stored starch through the night, then bring dusk forward without warning. A fixed rate starves or wastes; find the simple division that lands near zero at the expected dawn.' },
        { num: '4.12', kind: 'Concept', name: 'What a plant spends on breathing', deps: ['plant-4.4', 'plant-4.11'], refs: ['Taiz ch. 12', 'Raven ch. 6'],
          pic: 'Keep a day’s carbon books for a seedling, an old tree and a lotus flower that heats itself, splitting the breathing into growth, upkeep and heat. Bet first on which plant breathes away most of its income, then make the nights warmer and see whose books fail.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Roots, food and partners',
      summary: String.raw`Below ground, a plant searches for a dozen or more elements that it cannot live without. It takes them up through guarded gates, and it trades sugar with fungi and bacteria for more. Some plants steal from others, trap insects, or live on soil that would poison their neighbours. How much forests really share through fungi is still argued about.`,
      items: [
        { num: '5.1', kind: 'Concept', name: 'The essential elements and their hunger signs', deps: ['ecol-1.2'], refs: ['HMA §4.3.1', 'OpenStax §31.1'],
          pic: 'Leave one element at a time out of a nutrient solution and diagnose the leaves. Whether old or young leaves fade first tells you if the plant can move that element, which narrows the list quickly.' },
        { num: '5.2', kind: 'Concept', name: 'The gate in the root: the Casparian strip', deps: ['plant-1.4', 'physio-1.7'], refs: ['HMA §3.2.3', 'Taiz ch. 4'],
          pic: 'Send ions from soil to wood through the walls or through the cells, then draw the lignin band that seals the inner ring. Break the band and see which unwanted ions get in and which stored ones leak out.' },
        { num: '5.3', kind: 'Model', name: 'Root hairs and the empty zone around a root', deps: ['thermo-7.6'], refs: ['Taiz ch. 5', 'HMA §4.3.2'],
          pic: 'Let a root drink nitrate or phosphate and watch the empty zone spread fast or barely at all. Spend the same carbon on thicker roots, longer hairs or fungal threads, and find what pays for each nutrient.' },
        { num: '5.4', kind: 'Phenomenon', name: 'Mycorrhiza: trading sugar for phosphate', deps: ['plant-5.3'], refs: ['HMA §2.3.3', 'OpenStax §31.3'],
          pic: 'Set the exchange between a root and two fungi, one generous and one mean, and let each side reward the better partner. Add fertiliser until the plant does better alone, and tell the main kinds of mycorrhiza apart under the lens.' },
        { num: '5.5', kind: 'Phenomenon', name: 'Legume nodules and the policing of partners', deps: ['plant-5.4'], refs: ['HMA §2.2.1.3.2', 'Kiers et al. 2003'],
          pic: 'Follow the signals that open a root hair to the right bacteria, then pay sugar for nitrogen. Mix in cheating bacteria and switch the plant’s sanctions on and off to see whether the partnership survives.' },
        { num: '5.6', kind: 'Hypothesis', name: 'Do trees share through fungal networks? (contested)', deps: ['plant-5.4', 'causal-1.6'], refs: ['Karst et al. 2023'],
          pic: 'Add trenches, mesh and turned barriers to a tracer experiment, and see which routes for carbon each one rules out. Then grade a set of popular claims by the field evidence behind them.' },
        { num: '5.7', kind: 'Paper', name: 'Net transfer of carbon between trees',
          paper: { authors: 'Suzanne W. Simard, David A. Perry, Melanie D. Jones, David D. Myrold, Daniel M. Durall and Randy Molina', year: 1997, title: 'Net transfer of carbon between ectomycorrhizal tree species in the field', venue: 'Nature 388 (6642): 579–582', doi: '10.1038/41557' },
          introduces: [], deps: ['plant-5.4'], refs: [],
          pic: 'Label birch with one carbon isotope and fir with the other, shade the fir, and work out the net movement. Compare with the cedar control and list what the result does and does not show about the path taken.' },
        { num: '5.8', kind: 'Phenomenon', name: 'Plants that steal from plants', deps: ['plant-3.3', 'plant-5.4'], refs: ['OpenStax §31.3'],
          pic: 'Tap a host’s water, its sugar or both, and classify mistletoe, dodder, witchweed and Rafflesia by what they kept of their green parts. Release seeds that sprout only near a host’s root signal, and see how false signals waste them.' },
        { num: '5.9', kind: 'Model', name: 'When does it pay to eat insects?', deps: ['plant-5.1', 'plant-4.4'], refs: ['Givnish et al. 1984', 'OpenStax §31.3'],
          pic: 'Turn leaves into traps and lose some light to gain nitrogen, in habitats you set from shady to sunny and from dry to wet. The gain is real only in bright, wet, poor places; check it against where pitcher plants and sundews grow.' },
        { num: '5.10', kind: 'Phenomenon', name: 'Life on salt: mangroves and saltbushes', deps: ['plant-3.1', 'plant-5.2'], refs: ['Taiz ch. 24'],
          pic: 'Water a plant with ever saltier water and choose to filter, store or sweat out the salt. Find the salinity at which each strategy fails, and assign real species to them by looking at leaves and roots.' },
        { num: '5.11', kind: 'Phenomenon', name: 'Thriving on the poorest soils', deps: ['plant-5.3', 'plant-5.4'], refs: ['Taiz ch. 5'],
          pic: 'Give a plant old Australian sand with almost no phosphate, or metal-rich rock from New Caledonia. Choose fungi, dense cluster roots or metal storage in the leaves, and compare with banksias and the nickel tree Pycnandra acuminata.' },
        { num: '5.12', kind: 'Concept', name: 'The price of nitrogen: nitrate, ammonium or air', deps: ['plant-5.1', 'plant-5.5'], refs: ['Taiz ch. 13', 'Raven ch. 29'],
          pic: 'Supply nitrogen as nitrate, ammonium or gas and pay for each in electrons and sugar. Choose the source, and whether root or leaf does the work, for a sunny, a shaded and a waterlogged site, without letting ammonium pile up to a harmful level.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Growth and its signals',
      summary: String.raw`Plant cells grow by letting their own pressure stretch a softened wall. Small mobile molecules tell cells when to stretch, divide, branch, ripen or die. No hormone has one fixed meaning; the ratio, the place and the direction of flow matter. From these few signals come spirals of leaves, bushy hedges, tall rice and ripe bananas.`,
      items: [
        { num: '6.1', kind: 'Model', name: 'How a cell grows: pressure against a yielding wall', deps: ['plant-3.2', 'solid-1.3'], refs: ['Lockhart 1965', 'Taiz ch. 14'],
          pic: 'Set wall softness, yield point and water supply, and grow a cell. Double the pressure or loosen the wall, and find out when water supply and not the wall sets the pace.' },
        { num: '6.2', kind: 'Phenomenon', name: 'Wall fibres steer the direction of growth', deps: ['plant-6.1'], refs: ['Taiz ch. 14'],
          pic: 'Wrap a swelling cell with fibres in hoops, in a tilted helix or at random, and inflate it. You get a long cell, a twisted one or a ball; undo the order and a slim root turns fat.' },
        { num: '6.3', kind: 'Method', name: 'Auxin found with a block of agar', deps: ['plant-1.6'], refs: ['HMA §4.4.1', 'Taiz ch. 15'],
          pic: 'Collect whatever leaves the cut tip of an oat seedling in a jelly block, and place the block off-centre on a stump. Measure the bend for one, two and four tips to build a scale for something you cannot see.' },
        { num: '6.4', kind: 'Paper', name: 'Wuchsstoff und Wachstum',
          paper: { authors: 'F. W. Went', year: 1928, title: 'Wuchsstoff und Wachstum', venue: 'Recueil des travaux botaniques néerlandais 25 (1/2): 1–116', url: 'https://natuurtijdschriften.nl/pub/552385/RTBN1928025001001.pdf' },
          introduces: ['plant-6.3'], deps: ['plant-1.6'], refs: [],
          pic: 'Repeat the oat bending test and plot angle against the number of tips. Find the range where the line is straight, and use diffusion through stacked blocks to guess the size of the unknown molecule.' },
        { num: '6.5', kind: 'Model', name: 'Auxin flow that digs its own channels', deps: ['plant-6.3', 'plant-1.4'], refs: ['Taiz ch. 17', 'Taiz ch. 19'],
          pic: 'Let cells pump auxin and strengthen whichever pump carries more, and veins draw themselves from leaf to stem. Wound the stem and see whether the new strand goes round the cut; flip a cutting and find where roots form.' },
        { num: '6.6', kind: 'Phenomenon', name: 'Why pruning makes a bush', deps: ['plant-6.5'], refs: ['HMA §4.4.1', 'Taiz ch. 19'],
          pic: 'Cut a shoot, replace its tip with auxin, or graft it onto the root of a very bushy pea mutant. Work out from the grafts that a second signal, now called strigolactone, must come up from below.' },
        { num: '6.7', kind: 'Phenomenon', name: 'Root or shoot? The ratio of two hormones', deps: ['plant-6.3'], refs: ['HMA §4.4.2', 'Taiz ch. 19'],
          pic: 'Mix auxin and cytokinin on a grid of dishes and see callus, roots, shoots or nothing. Navigate a lump of tissue through three dishes until it becomes a whole plant.' },
        { num: '6.8', kind: 'Phenomenon', name: 'Foolish seedlings: gibberellin and height', deps: ['plant-6.1'], refs: ['HMA §4.4.3', 'Taiz ch. 19'],
          pic: 'Infect rice with the bakanae fungus studied by Kurosawa in Taiwan and see it outgrow and collapse. Treat several dwarfs with the hormone and sort those that cannot make it from those that cannot hear it.' },
        { num: '6.9', kind: 'Phenomenon', name: 'One ripe fruit: ethylene and the climacteric', deps: ['plant-6.3', 'sysbio-2.5'], refs: ['HMA §4.4.5', 'Taiz ch. 21'],
          pic: 'Store bananas, mangoes, strawberries and grapes with or without one ripe neighbour. Fruits with a self-boosting signal flip together, others never do; pick temperature, air and a gas filter to save a shipment.' },
        { num: '6.10', kind: 'Model', name: 'Leaf spirals from crowding at the tip', deps: ['plant-6.5', 'art-10.6', 'mathbio-9.4'], refs: ['Taiz ch. 19'],
          pic: 'Let each new leaf appear where the older ones leave most room, and change how fast the tip expands. Opposite pairs, spirals and Fibonacci counts arise without a plan; knock out one young leaf and see the next shift.' },
        { num: '6.11', kind: 'Concept', name: 'How old is a plant? Ageing without a set lifespan', deps: ['plant-1.6', 'ecol-2.2', 'bighist-1.5'], refs: ['Taiz ch. 22'],
          pic: 'Give an age to a bristlecone pine, a creosote ring, the aspen clone Pando and a Welwitschia, choosing whether to count the stem, the tissue or the clone. The ranking changes with the definition, and so does the error.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Sensing and moving',
      summary: String.raw`A rooted organism still notices light, gravity, touch, neighbours and the time of day. It answers mostly by growing, and in a few cases by snapping shut in a tenth of a second. Careful experiments with caps, clocks and tilted pots separate the sense from the response. Claims that plants learn are weighed here by the same standards.`,
      items: [
        { num: '7.1', kind: 'Phenomenon', name: 'Bending towards light: where is the eye?', deps: ['plant-1.6'], refs: ['HMA §4.2.1', 'Taiz ch. 18'],
          pic: 'Light a grass seedling from one side with its tip bare, capped, or with only its base covered in sand. Predict each result and work out that the place that senses is not the place that bends.' },
        { num: '7.2', kind: 'Paper', name: 'The Power of Movement in Plants',
          paper: { authors: 'Charles Darwin, assisted by Francis Darwin', year: 1880, title: 'The Power of Movement in Plants', venue: 'London: John Murray', doi: '10.5962/bhl.title.102319' },
          introduces: ['plant-7.1'], deps: ['plant-1.6'], refs: [],
          pic: 'Trace a shoot tip on a glass plate every hour as the Darwins did and connect the dots. Separate the everyday circling from a true bend towards a lamp, and tally the capped and bare seedlings.' },
        { num: '7.3', kind: 'Model', name: 'The Cholodny–Went model of bending', deps: ['plant-7.1', 'plant-6.3'], refs: ['Taiz ch. 18', 'HMA §4.2.1'],
          pic: 'Shift a share of the auxin to the dark side and compute the bend from the difference in growth. Slip a glass plate into the tip to block the shift, and compare with the rival idea that light destroys auxin.' },
        { num: '7.4', kind: 'Phenomenon', name: 'Which way is down? Falling starch grains', deps: ['plant-7.3'], refs: ['HMA §4.2.1', 'Taiz ch. 18'],
          pic: 'Tilt a root, spin it slowly on a wheel or whirl it in a centrifuge, and follow the starch grains in its cap. Test whether the response goes with force or with angle, and try a mutant without starch.' },
        { num: '7.5', kind: 'Phenomenon', name: 'Phytochrome: a switch thrown by red light', deps: ['plant-4.3'], refs: ['HMA §4.2.3', 'Taiz ch. 16'],
          pic: 'Flash lettuce seeds with red and far-red in any order you like and count seedlings. Only the last flash matters; find how long you may wait before the second flash can no longer undo the first.' },
        { num: '7.6', kind: 'Phenomenon', name: 'Escaping the shade of a neighbour', deps: ['plant-7.5', 'plant-2.1', 'game-6.1'], refs: ['HMA §4.2.4', 'Taiz ch. 16'],
          pic: 'Filter sunlight through green leaves and read the ratio of red to far-red. Set how strongly a plant stretches in reply, plant a crowd of them, and see why a field of polite plants yields more but is easily invaded.' },
        { num: '7.7', kind: 'Phenomenon', name: 'The plant clock runs in constant darkness', deps: ['sysbio-5.5'], refs: ['Taiz ch. 15', 'Taiz ch. 20'],
          pic: 'Put a leaf that folds at night into De Mairan’s dark cupboard and record its free-running day. Shift the lamps by six hours, count the days to recover, and raise plants whose inner day does not match the outer one.' },
        { num: '7.8', kind: 'Phenomenon', name: 'The snap of the Venus flytrap', deps: ['solid-10.8', 'plant-3.2', 'physio-2.1'], refs: ['HMA §4.2.1', 'Forterre et al. 2005'],
          pic: 'Touch one hair twice, or two hairs once, and vary the wait to find how the trap counts. Then change the lobe’s curvature and thickness until the snap turns into a slow close.' },
        { num: '7.9', kind: 'Phenomenon', name: 'Climbers: searching circles and handed twines', deps: ['plant-7.2'], refs: ['Edwards et al. 2007'],
          pic: 'Swing a shoot through the air until it meets a pole, and vary the pole’s thickness until it slips. Code twining direction on photographs from both hemispheres and test the tale that it follows the Sun.' },
        { num: '7.10', kind: 'Phenomenon', name: 'Dead parts that move: cones, awns and pods', deps: ['plant-6.2'], refs: ['HMA §2.6.2'],
          pic: 'Glue two layers that swell in different directions and change the humidity: a pine scale opens, a wild wheat awn digs, a pod twists and bursts. Find the fibre angles that give bending rather than coiling.' },
        { num: '7.11', kind: 'Hypothesis', name: 'Can plants learn? (contested)', deps: ['plant-7.8', 'psych-10.1', 'psych-12.7'], refs: ['Gagliano et al. 2016', 'Markel 2020'],
          pic: 'Drop a potted Mimosa again and again until its leaves stay open, then add the control that tells tiredness from learning. Read the pea experiment and its failed repeat side by side and set the sample size you would demand.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Time to flower',
      summary: String.raw`Flowering at the wrong moment can cost a plant all its seed. Plants read the length of the night, remember the winter and add up warm days. A protein made in the leaves carries the decision to the tip of the shoot. There, a few groups of genes turn would-be leaves into the parts of a flower. Diaries and records of flowering, some many centuries long, now show spring moving.`,
      items: [
        { num: '8.1', kind: 'Model', name: 'Chill first, then warmth: when do buds break?', deps: ['energy-9.3'], refs: ['Taiz ch. 18'],
          pic: 'Set how many cold weeks a beech, a hazel and a peach need before warmth starts to count, then run them through mild and hard winters. Find the warm winter that hurries one tree and delays another, and the late frost that punishes the hasty one.' },
        { num: '8.2', kind: 'Method', name: 'From blossom date to March temperature: Kyoto', deps: ['plant-8.1', 'stat-12.1', 'hist-9.11'], refs: ['Aono & Kazui 2008'], pic: 'Take Aono’s compiled blossom dates as given, fit them to thermometer readings in the years that have both, and use the fit to estimate March temperatures for earlier centuries. Then hold back some years as a test and find how much of the recent shift is city warming.' },
        { num: '8.3', kind: 'Phenomenon', name: 'Long-day and short-day plants', deps: ['plant-7.5', 'climate-1.8'], refs: ['HMA §4.2.3', 'Taiz ch. 20'],
          pic: 'Grow soybean, spinach and tomato under lamps with the day length you set, and sort them by response. Then place them at the equator, in Delhi and in Tromsø, and find who never flowers there.' },
        { num: '8.4', kind: 'Paper', name: 'Effect of the relative length of day and night',
          paper: { authors: 'W. W. Garner and H. A. Allard', year: 1920, title: 'Effect of the relative length of day and night and other factors of the environment on growth and reproduction in plants', venue: 'Journal of Agricultural Research 18 (11): 553–606', url: 'https://archive.org/details/journalofagricul18unit' },
          introduces: ['plant-8.3'], deps: [], refs: [],
          pic: 'Take over a field of giant tobacco that will not bloom before frost. Rule out temperature, moisture and food one by one, then wheel pots into a dark shed each afternoon and see what changes.' },
        { num: '8.5', kind: 'Phenomenon', name: 'It is the night that is measured', deps: ['plant-8.3', 'plant-7.5'], refs: ['HMA §4.2.3', 'Taiz ch. 20'],
          pic: 'Interrupt a long night with one minute of light, or a long day with one minute of dark. Vary the colour and timing of the flash, and work out how growers keep chrysanthemums or poinsettias waiting.' },
        { num: '8.6', kind: 'Model', name: 'A clock and a light meter: external coincidence', deps: ['plant-8.5', 'plant-7.7', 'sysbio-3.2'], refs: ['Taiz ch. 20'],
          pic: 'Let a clock raise a flowering protein every late afternoon and let light protect it. Stretch the day until the peak falls in the light and the signal fires; then break the clock and predict what the mutant does.' },
        { num: '8.7', kind: 'Phenomenon', name: 'Florigen: a message from leaf to tip', deps: ['plant-8.3', 'plant-3.8'], refs: ['Taiz ch. 20', 'HMA §4.2.2'],
          pic: 'Give the right day length to one leaf only, graft it to a plant in the wrong days, and cut the bark ring at different hours. Time the signal’s journey and place Chailakhyan’s 1930s idea beside the protein found seventy years later.' },
        { num: '8.8', kind: 'Phenomenon', name: 'Vernalisation: remembering the winter', deps: ['plant-8.6', 'sysbio-4.1'], refs: ['Taiz ch. 20'],
          pic: 'Give a winter cereal or cress between zero and twelve weeks of cold, then warm it. Cell by cell a brake is switched off and stays off; the number of weeks sets the share of cells, not the depth in each.' },
        { num: '8.9', kind: 'Paper', name: 'The war of the whorls',
          paper: { authors: 'Enrico S. Coen and Elliot M. Meyerowitz', year: 1991, title: 'The war of the whorls: genetic interactions controlling flower development', venue: 'Nature 353 (6339): 31–37', doi: '10.1038/353031a0' },
          introduces: [], deps: ['plant-1.3'], refs: [],
          pic: 'Study single mutants of snapdragon and thale cress and deduce three overlapping gene activities yourself, then predict the double mutants before uncovering them. Ask how far the result bears out Goethe’s hunch of 1790 that petals are altered leaves.' },
        { num: '8.10', kind: 'Phenomenon', name: 'Mast years and the bamboo calendar', deps: ['ecol-5.1', 'plant-8.1'], refs: ['Veller et al. 2015'],
          pic: 'Let trees seed every year or save up and seed together, and feed the seed-eaters either way. Change the cycle of a few bamboos by mutation, and look for the reason why known cycles share small factors.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Pollen, seeds and offspring',
      summary: String.raw`Plants cannot go out to find a partner, so they hire wind, water and animals. Colours, scents and shapes are signals, and some of them are lies. A seed packs an embryo with food and a rule for when to wake, which may be after centuries. Selfing and cloning are other ways to multiply, with gains and risks of their own.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'From flower to fruit: double fertilisation', deps: ['plant-8.9'], refs: ['HMA §2.6.3', 'OpenStax §32.1'],
          pic: 'Guide a pollen tube to the ovule and place its two sperm cells. Send one to the wrong target and see what fails; then trace each part of a peach, a pea pod and a maize grain back to the flower, counting chromosome sets.' },
        { num: '9.2', kind: 'Paper', name: 'Das entdeckte Geheimniss der Natur',
          paper: { authors: 'Christian Konrad Sprengel', year: 1793, title: 'Das entdeckte Geheimniss der Natur im Bau und in der Befruchtung der Blumen', venue: 'Berlin: Friedrich Vieweg', doi: '10.5962/bhl.title.13716' },
          introduces: ['plant-9.3'], deps: ['plant-9.1'], refs: [],
          pic: 'Take a drawn flower apart as Sprengel did and ask of each hair, spot and spur what it is for. Bag some flowers and open others, and decide which of his guesses the seed counts support.' },
        { num: '9.3', kind: 'Phenomenon', name: 'Nectar guides: a flower seen by a bee', deps: ['cg-9.10', 'plant-1.4'], refs: ['OpenStax §32.2'],
          pic: 'Move the three colour sensors from human to honeybee to hummingbird sensitivities and look again at the same petals. Hidden targets appear and red flowers fade; design a flower one visitor sees and another misses.' },
        { num: '9.4', kind: 'Hypothesis', name: 'Do pollination syndromes predict visitors? (contested)', deps: ['plant-9.3', 'ecol-5.11'], refs: ['Ollerton et al. 2009', 'HMA §2.7.2'],
          pic: 'Guess the visitor of flowers from colour, scent and shape, and score yourself against recorded visits. Compare your rate with that of a published global test, by region and by syndrome.' },
        { num: '9.5', kind: 'Phenomenon', name: 'The long spur and the predicted moth', deps: ['plant-9.3', 'popgen-9.10'], refs: ['Darwin 1862'],
          pic: 'Let spur length and tongue length evolve together, and see each generation lengthen the other. Then stand in 1862 with Darwin’s Madagascan orchid Angraecum sesquipedale and say which moth should exist, and how you would prove it.' },
        { num: '9.6', kind: 'Phenomenon', name: 'Flowers that lie', deps: ['plant-9.3', 'popgen-4.11'], refs: ['OpenStax §32.2'],
          pic: 'Offer food, fake food or a fake mate and let bees learn. A liar does well while it is rare; raise its share and see why some orchids vary their colours, and why cheats seldom take over.' },
        { num: '9.7', kind: 'Phenomenon', name: 'Refusing one’s own pollen', deps: ['popgen-4.11', 'plant-9.1'], refs: ['Taiz ch. 21'],
          pic: 'Cross plants that carry different recognition alleles and see which pollen tubes stop. Plan an orchard in which every tree has a match, and shrink a rare population until most partners are refused.' },
        { num: '9.8', kind: 'Model', name: 'When does selfing win?', deps: ['plant-9.7', 'popgen-1.14'], refs: ['Lande & Schemske 1985'],
          pic: 'Release a selfing mutant among outcrossers and set how weak inbred seedlings are. Find the break-even level near one half, then remove the pollinators and see it shift.' },
        { num: '9.9', kind: 'Concept', name: 'Cloning: runners, bulbs and suckers', deps: ['plant-1.3', 'popgen-8.11'], refs: ['OpenStax §32.3'],
          pic: 'Fill a meadow by runners or by seed, then bring a new disease or move the good patches. Map invented DNA samples to tell how many individuals stand in one grove, and see how far cloned bananas push the risk.' },
        { num: '9.10', kind: 'Concept', name: 'Fruits by origin and by carrier', deps: ['plant-9.1'], refs: ['HMA §2.7.3', 'OpenStax §32.2'],
          pic: 'Sort strawberry, cucumber, peanut, almond, fig and coconut twice, once by the flower parts they come from and once by how they travel. The kitchen’s list, the botanist’s and the bird’s hardly agree.' },
        { num: '9.11', kind: 'Model', name: 'Wings, plumes and the flight of seeds', deps: ['plant-9.10', 'mathbio-8.16'], refs: ['OpenStax §32.2'],
          pic: 'Change a seed’s weight, wing and height of release and let a gusty wind take it. Most fall close by, but the rare far flights grow with updraughts; find what sets the tail of the curve.' },
        { num: '9.12', kind: 'Phenomenon', name: 'Seeds that sleep for a century', deps: ['epi-9.1', 'ecol-2.11'], refs: ['HMA §4.2.5', 'Taiz ch. 18'],
          pic: 'Dig up one bottle of William Beal’s 1879 seed experiment at each date you choose and estimate the survival curve from few seeds. Set moisture and temperature for a seed bank, and see where a two-thousand-year-old Judean date fits.' },
        { num: '9.13', kind: 'Phenomenon', name: 'Waking up: how a seed germinates', deps: ['plant-9.12', 'plant-3.1', 'plant-6.8'], refs: ['Taiz ch. 18', 'HMA §4.6.4'],
          pic: 'Cut barley grains so that one half has no embryo, and lay both on starch jelly with and without gibberellin to find out who gives the order to unlock the food. Then sow large and small seeds at several depths and find which run out before they reach light.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'The families of plants',
      summary: String.raw`About half a billion years ago, relatives of freshwater algae took to the land. Mosses, ferns, conifers and flowering plants each solved the problems of drying, standing and mating in their own way. Names, keys and family trees bring order to several hundred thousand species. Fossils and DNA agree on much of the story, and disagree on some interesting parts of it.`,
      items: [
        { num: '10.1', kind: 'Method', name: 'Naming a plant so that everyone agrees', deps: ['plant-1.1'], refs: ['HMA §2.1.2', 'Raven ch. 12'],
          pic: 'Untangle one plant with ten names and one name shared by four plants, using type sheets and publication dates. Then follow the vote in Madrid in 2024 that took a racial slur out of more than 200 names, and argue which kinds of name should be open to change.' },
        { num: '10.2', kind: 'Paper', name: 'Species Plantarum',
          paper: { authors: 'Carl Linnaeus', year: 1753, title: 'Species Plantarum', venue: 'Stockholm: Laurentius Salvius', doi: '10.5962/bhl.title.669' },
          introduces: ['plant-10.1'], deps: ['plant-1.1'], refs: [],
          pic: 'Sort flowers into Linnaeus’s classes by counting stamens, and see lily and rush share a drawer while close kin are split. Shorten one of his long phrase names to two words without losing the plant.' },
        { num: '10.3', kind: 'Method', name: 'Keys and families: identify the unknown', deps: ['plant-10.1', 'info-1.5'], refs: ['HMA §2.7.4', 'Raven ch. 12'],
          pic: 'Build a yes-or-no key that identifies sixteen flowers in as few questions as you can. Test it on a damaged specimen, then learn six large families from their floral formulas, from daisies and orchids to grasses and legumes.' },
        { num: '10.4', kind: 'Concept', name: 'Two bodies in one life: alternation of generations', deps: ['plant-1.1', 'plant-9.1'], refs: ['HMA §2.5.1', 'OpenStax §25.1'],
          pic: 'Walk one life cycle for moss, fern, pine and lily and mark each cell as having one or two sets of chromosomes. Slide along the series and see one body shrink from a green plant to a few hidden cells.' },
        { num: '10.5', kind: 'Paper', name: 'On the Germination … of the Higher Cryptogamia',
          paper: { authors: 'Wilhelm Hofmeister', year: 1862, title: 'On the Germination, Development, and Fructification of the Higher Cryptogamia, and on the Fructification of the Coniferae', venue: 'London: Ray Society (translated by F. Currey; German original of the first part 1851)', doi: '10.5962/bhl.title.60930' },
          introduces: ['plant-10.4'], deps: ['plant-10.2'], refs: [],
          pic: 'Match shuffled drawings of spores, prothalli, embryos and cones from four groups into one common sequence. Find the step that shows a seed to be a fern’s hidden generation.' },
        { num: '10.6', kind: 'Event', name: 'From algae to land', deps: ['plant-10.4', 'bioinf-5.10'], refs: ['HMA §2.5.1', 'OpenStax §25.2'],
          pic: 'Place cuticle, pores, tough spores and protected embryos on a tree of green algae and land plants with as few changes as possible. See which “land” traits were already there in the water.' },
        { num: '10.7', kind: 'Concept', name: 'Mosses and their kin: living without pipes', deps: ['plant-10.4', 'plant-3.1'], refs: ['HMA §2.5.2', 'Raven ch. 16'],
          pic: 'Raise a plant from a millimetre to a metre with and without pipes and find the height at which diffusion fails. Dry a moss to a crisp, wet it again, and compare its carbon books with a plant that defends its water.' },
        { num: '10.8', kind: 'Hypothesis', name: 'Who branched off first? (contested)', deps: ['plant-10.7', 'bioinf-5.13'], refs: ['Puttick et al. 2018'],
          pic: 'Change the model of evolution and the set of genes, and watch hornworts, liverworts and mosses regroup. Judge which tree makes the first land plants simple and which makes liverworts simplified.' },
        { num: '10.9', kind: 'Concept', name: 'Ferns, clubmosses and the coal forests', deps: ['plant-10.4', 'plant-1.7'], refs: ['HMA §2.5.3', 'Raven ch. 17'],
          pic: 'Piece together one tree from fossil bark, roots and leaves that were given different names. Then bury the forest, change the rates of growth and decay, and follow what happens to coal and air.' },
        { num: '10.10', kind: 'Concept', name: 'The seed: a mother’s packed lunch', deps: ['plant-10.4', 'plant-9.12'], refs: ['OpenStax §26.2', 'Raven ch. 18'],
          pic: 'Release spores or seeds of equal total weight into wet, dry, open and shaded ground and count survivors. Then compare cycads, ginkgo, conifers and Welwitschia and find which still have swimming sperm.' },
        { num: '10.11', kind: 'Hypothesis', name: 'Darwin’s abominable mystery (contested)', deps: ['plant-10.10', 'plant-2.5', 'popgen-3.9'], refs: ['Feild et al. 2011', 'OpenStax §26.3'],
          pic: 'Lay the fossil record of flowering plants beside dates from DNA and measure the gap. Test proposed keys to success, such as denser leaf veins, insects and fast life cycles, by the order in which they appear.' },
        { num: '10.12', kind: 'Phenomenon', name: 'New species by doubling chromosomes', deps: ['popgen-1.1', 'plant-9.7'], refs: ['Raven ch. 12'],
          pic: 'Cross two species, get a sterile hybrid and double its set to restore pairing. Follow Tragopogon in North America and cordgrass in England, species less than two centuries old, and see why a rare doubled plant struggles for mates.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Defence and hardship',
      summary: String.raw`Plants cannot run away, so they arm themselves. Thorns, latex and thousands of bitter molecules slow the eaters down, and ants can be hired as guards. Each cell can also recognise germs and sacrifice itself. Defences cost growth, and enemies answer in turn. Fire, frost and drought need yet other tricks.`,
      items: [
        { num: '11.1', kind: 'Phenomenon', name: 'Thorns, hairs and sticky milk', deps: ['plant-1.3'], refs: ['HMA §3.4.3', 'Taiz ch. 23'],
          pic: 'Compare spine length on acacia branches below and above a giraffe’s reach, inside and outside a fence. Decide whether spines are a fixed trait or a reply, and pick the defence that stops a goat, an aphid and a caterpillar.' },
        { num: '11.2', kind: 'Concept', name: 'Chemical defences and who pays attention', deps: ['plant-11.1'], refs: ['OpenStax §30.6', 'Taiz ch. 23'],
          pic: 'Sort caffeine, tannin, mustard oil, resin and nicotine by building blocks, and by whether they poison or merely spoil the meal. Offer them to a generalist and a specialist insect and see the specialist follow the smell.' },
        { num: '11.3', kind: 'Hypothesis', name: 'Grow or defend? The resource hypothesis', deps: ['plant-11.2', 'plant-2.4', 'opt-1.9'], refs: ['Coley et al. 1985'],
          pic: 'Divide carbon between growth and defence on rich and on poor soil and find the best share. Slow growers should arm themselves more; test this with fenced and open plots in invented data, then with a published pattern.' },
        { num: '11.4', kind: 'Paper', name: 'Butterflies and plants: a study in coevolution',
          paper: { authors: 'Paul R. Ehrlich and Peter H. Raven', year: 1964, title: 'Butterflies and Plants: A Study in Coevolution', venue: 'Evolution 18 (4): 586–608', doi: '10.1111/j.1558-5646.1964.tb01674.x' },
          introduces: [], deps: ['plant-11.2'], refs: [],
          pic: 'Link butterfly groups to the plant families their caterpillars eat and look for shared chemistry across unrelated plants. Shuffle the links to see which patterns chance alone could make.' },
        { num: '11.5', kind: 'Paper', name: 'Ants and acacias in Central America',
          paper: { authors: 'Daniel H. Janzen', year: 1966, title: 'Coevolution of Mutualism between Ants and Acacias in Central America', venue: 'Evolution 20 (3): 249–275', doi: '10.1111/j.1558-5646.1966.tb03364.x' },
          introduces: [], deps: ['plant-11.1'], refs: [],
          pic: 'Remove the ants from half of a set of swollen-thorn acacias and follow growth, damage and vines, as Janzen did. Then fence out the large browsers, the test made in Kenya four decades later on another acacia, and predict whether the tree goes on paying its guards.' },
        { num: '11.6', kind: 'Phenomenon', name: 'Defences raised after the first bite', deps: ['plant-11.2'], refs: ['Taiz ch. 23'],
          pic: 'Keep defences always on, or switch them on when bitten, and set how fast the enemy eats and how often it comes. Find when delay is cheap and when it kills, and block jasmonate to disarm the alarm.' },
        { num: '11.7', kind: 'Hypothesis', name: 'Talking trees: do neighbours listen? (contested)', deps: ['plant-11.6', 'causal-2.2'], refs: ['Baldwin & Schultz 1983', 'Taiz ch. 23'],
          pic: 'Place damaged and whole plants in shared or separate air and measure the neighbours’ chemistry. Vary distance and replication, and tell apart a message to neighbours, eavesdropping and a signal within one plant.' },
        { num: '11.8', kind: 'Model', name: 'Gene for gene: lock, key and disease', deps: ['popgen-4.11', 'plant-1.4'], refs: ['Flor 1971', 'Taiz ch. 23'], pic: 'Cross flax lines and rust strains in a table and mark who falls ill, as Flor did, until one pair of genes explains each entry. Then plant one resistance gene everywhere, see how long it lasts, and test whether stacking or rotating genes holds out longer.' },
        { num: '11.9', kind: 'Paper', name: 'The plant immune system',
          paper: { authors: 'Jonathan D. G. Jones and Jeffery L. Dangl', year: 2006, title: 'The plant immune system', venue: 'Nature 444 (7117): 323–329', doi: '10.1038/nature05286' },
          introduces: [], deps: ['plant-11.8'], refs: [],
          pic: 'Climb the paper’s zigzag: a general alarm, a germ that muffles it, a receptor that spots the muffler, a new muffler. Choose moves for each side and find where the defence crosses the threshold of cell death.' },
        { num: '11.10', kind: 'Hypothesis', name: 'Do plants poison their neighbours? (contested)', deps: ['plant-11.2', 'ecol-5.7'], refs: ['Taiz ch. 23'],
          pic: 'Explain the bare ring under a walnut by shade, thirst, hungry animals, microbes or poison, and design pots and fences that separate them. Add realistic soil and doses, and see why some famous cases weakened and several knapweed papers were withdrawn.' },
        { num: '11.11', kind: 'Phenomenon', name: 'Living with fire', deps: ['plant-9.12', 'ecol-9.7'], refs: ['HMA §5.4.7'],
          pic: 'Set how often fire comes and choose thick bark, a buried store that resprouts or cones that open in heat. Find the interval at which each fails, and test smoke water on seeds from fynbos and Australian heath.' },
        { num: '11.12', kind: 'Phenomenon', name: 'Drying out without dying', deps: ['plant-3.2', 'plant-10.7'], refs: ['Taiz ch. 24'],
          pic: 'Dry a leaf cell to one twentieth of its water and choose sugars, folding walls or stored proteins to protect it. Revive resurrection plants such as Xerophyta or Myrothamnus, and compare with ice drawing water from cells in frost.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Plants and people',
      summary: String.raw`People everywhere have named, tended, traded and studied plants, and much botanical knowledge began outside universities. Herbaria and local names are data about both nature and history. Medicines and rubber raise the question of who found them and who gains. The chapter closes with the plants now at risk, and the ways in which they can be kept.`,
      items: [
        { num: '12.1', kind: 'Hypothesis', name: 'Do people overlook plants? (contested)', deps: ['plant-1.2', 'psych-12.6'], refs: ['Wandersee & Schussler 1999'],
          pic: 'Glance at scenes and list what you remember, then compare plants with animals of equal size and colour. Look at who was tested in published studies, and ask whether the effect holds for farmers, foragers and gardeners.' },
        { num: '12.2', kind: 'Concept', name: 'Folk names and botanical species', deps: ['plant-10.1', 'ling-6.12', 'anthro-9.5'], refs: ['Balick & Cox'], pic: 'Lay a published list of local plant names over botanical species and mark one-to-one, lumped and split cases. Test whether use, size or danger predicts where people split more finely than botanists.' },
        { num: '12.3', kind: 'Paper', name: 'Folk taxonomies and biological classification', paper: { authors: 'Brent Berlin, Dennis E. Breedlove and Peter H. Raven', year: 1966, title: 'Folk Taxonomies and Biological Classification', venue: 'Science 154 (3746): 273–275', doi: '10.1126/science.154.3746.273' }, introduces: [], deps: ['plant-10.1', 'anthro-9.5'], refs: [], pic: 'Re-sort a sample of Tzeltal plant names from Chiapas by how they map onto species, as in the paper’s table. See how the headline changes when cultivated and wild plants are counted apart.' },
        { num: '12.4', kind: 'Method', name: 'What a pressed plant can still tell', deps: ['plant-10.1', 'plant-2.11'], refs: ['Raven ch. 12'],
          pic: 'Read real herbarium labels from open collections and turn them into a map, a flowering date and a leaf sample. Correct for roadside collecting and lost sheets, and find the label that hides a local collector’s name.' },
        { num: '12.5', kind: 'Method', name: 'From healing plant to tested medicine', deps: ['plant-11.2', 'pharm-1.1', 'org-12.7'], refs: ['Balick & Cox'], pic: 'Take willow bark, foxglove and St John’s wort and choose for each a tea, a measured extract or a single molecule, then see how the dose varies from batch to batch. Sort these and other plant remedies by the trials behind them, not by age or fame, with qinghao as the worked example.' },
        { num: '12.6', kind: 'Event', name: 'Seeds of empire: cinchona and rubber', deps: ['bighist-7.7', 'plant-9.12'], refs: ['Balick & Cox'],
          pic: 'Trace dated shipments of cinchona and rubber seed between the Andes, the Amazon, Kew, Java, Ceylon and Malaya on a map. Read a planter’s, a botanist’s and a tapper’s sources side by side, and mark whose knowledge is missing.' },
        { num: '12.7', kind: 'Concept', name: 'Who owns plant knowledge? Sharing the benefits', deps: ['plant-12.5', 'plant-12.6'], refs: ['Balick & Cox'],
          pic: 'Compare two South African agreements, hoodia with the San in 2003 and rooibos with San and Khoi councils in 2019: who signed, what was paid and what arrived. Set consent, payment and secrecy terms for an invented project and test them against the Nagoya Protocol.' },
        { num: '12.8', kind: 'Method', name: 'How many plants are at risk?', deps: ['plant-10.1', 'epi-6.2'], refs: ['Nic Lughadha et al. 2020'],
          pic: 'Assess a species from its range, trend and number of sites with simplified Red List rules. Then estimate the share at risk among all plants when assessors chose the worrying ones first.' },
        { num: '12.9', kind: 'Method', name: 'Saving a species: seed bank, garden or wild?', deps: ['plant-9.12', 'plant-12.8', 'popgen-2.9'], refs: ['HMA §5.3.3', 'Taiz ch. 18'],
          pic: 'Spend one budget on fencing a site, banking seed or growing plants in gardens for ten species with different needs. Find the species whose seeds cannot be dried, and choose mothers so that few seeds hold most of the variety.' },
      ],
    },
  ],
};
