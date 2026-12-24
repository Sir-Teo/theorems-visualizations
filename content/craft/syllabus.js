// Syllabus — Textiles, Ceramics and Craft (curated course; see collection.js for references)
//
// Sources consulted (December 2026):
//   Textbooks and handbooks
//   · Textile manufacturing and testing (INFLIBNET, India) — contents read: fibres, yarns, spinning, dobby and
//     jacquard, basic weaves, warp and weft knitting, non-wovens, testing: https://ebooks.inflibnet.ac.in/hsp08/
//   · Binns, The Potter’s Craft (public domain) — contents read: nature of clay, hand building, wheel, casting,
//     glazes and their defects, fire: https://www.gutenberg.org/ebooks/40411
//   · Cox, Pottery, for Artists, Craftsmen & Teachers (public domain) — contents read: clays and pastes, built and
//     thrown shapes, drying, biscuit and glost firing, glazes, kilns: https://www.gutenberg.org/ebooks/38248
//   · Forest Products Laboratory, Wood Handbook, FPL-GTR-282 (2021) — chapter list read: moisture relations (4),
//     mechanical properties (5), fastenings (8), adhesives (10), drying (13), finishing (16):
//     https://research.fs.usda.gov/treesearch/62200
//   · Emery, The Primary Structures of Fabrics, and Seiler-Baldinger, Textiles: A Classification of Techniques —
//     library records only (order of the classes, no full contents seen): https://zenon.dainst.org/Record/000148212/Description
//   · McCreight, The Complete Metalsmith — publisher’s section list (metals, tools, surfaces, shaping, joining,
//     casting, stones, mechanisms): https://www.brynmorgen.com/the-complete-metalsmith-professional-edition
//   · Dillmont, Encyclopedia of Needlework (public domain): https://www.gutenberg.org/ebooks/20776
//   Rhodes, Hoadley, Kadolph & Marcketti, Adamson and Demaine & O’Rourke are cited at book level, because their
//   contents pages could not be read in full.
//   Courses
//   · Skidmore College AR 215 Textile Structures (felting, netting, knotting, plaiting, knitting, then the loom):
//     https://www.skidmore.edu/art/studios/fibers/textile-structures.php
//   · MIT 6.849 Geometric Folding Algorithms: https://ocw.mit.edu/courses/6-849-geometric-folding-algorithms-linkages-origami-polyhedra-fall-2012/
//   · Glendale Community College ART 195 Glaze Calculation (clay minerals, deflocculation, mole per cent, frits):
//     https://gcc.glendale.edu/ceramics/195coursedesc.html (seen as a search summary)
//   Compared by the second reader (December 2026), with what each one added:
//   · Barber, Prehistoric Textiles (1991), contents in library records (ch. 1 fibres, 2 spinning, 3 looms incl. tablet
//     weaving and sprang, 10 dyes): https://www.fulcrum.org/concern/monographs/k643b291d → tablet weaving and sprang
//   · Davis Publications, high-school ceramics course, full contents read (lids, spouts, handles, underglaze, overglaze,
//     blue-and-white, raku, wood firing): https://www.davisart.com/sites/default/assets/File/high-school-ceramics-curriculum-table-of-contents.pdf
//     → a pot that pours, cobalt and enamels, ash, salt and raku
//   · MIT 4.296 Furniture Making, syllabus read (hand tools, joinery, bending, turning, finishing):
//     https://ocw.mit.edu/courses/4-296-furniture-making-spring-2005/pages/syllabus → the cutting edge
//   · Hodges, Artifacts, description only (clay, glass, metals, stone, wood, fibres, leather, bone, dyes).
//   Also added: glue and veneer (Wood Handbook ch. 10–11), block printing, barkcloth, glass beads.
//   Removed: one duplicate of Ingold’s paper; the papers by Poincloux et al. 2018 (kept as a ref), Dejoie et al. 2014 and
//   Epstein 1998 (kept as a ref).
//   Lists and open data that the lessons use
//   · UNESCO lists of intangible cultural heritage: https://ich.unesco.org/en/lists
//   · On-Line Digital Archive of Documents on Weaving, University of Arizona: https://www2.cs.arizona.edu/patterns/weaving/
//   · The Met Open Access CSV (CC0): https://github.com/metmuseum/openaccess
//   · Open Khipu Repository (SQLite): https://github.com/khipulab/open-khipu-repository
//   · Open Repair Alliance data (CC BY-SA): https://github.com/openrepair/data
//   · Fourth All India Handloom Census 2019–20: https://pib.gov.in/PressReleasePage.aspx?PRID=1806546
// Owned elsewhere and cited in deps, not repeated: first pottery, loom, glass, paper, bronze and steel as inventions, the
//   textile machines and synthetic dyes as an industry (tech); wallpaper and frieze groups, colour vision, pigment
//   mixing (art); steel phases, hardening, fracture (mat); beams and torsion (solid); eutectics and contact angles
//   (pchem); the ship of Theseus (phil); the hyperbolic plane (dg).
// Left out and why: clothing cut and fashion history (too large; only the zero-waste cut is kept), typography, posters and
//   photography (design), factory processes and tolerances (manuf), carpentry of whole buildings (arch, civil), dating
//   and provenance of finds (archaeo), ritual meaning and gift exchange (anthro), cooking (agri, nutr), technical
//   textiles and textile testing standards (manuf). Full recipes for toxic work (mercury gilding, lead glazing, cyanide)
//   are not given; they appear only as hazards.
//   Kept short or left to neighbours: the spinning wheel and spinning machines (tech), sawing patterns and
//   frame-and-panel doors (named under wood movement), knotted nets (under looped bags), glaze faults beyond running and crazing.
// Refs in short form: Clapham, “When a Fabric Hangs Together”, Bull. London Math. Soc. 12 (1980) 161–164, doi:10.1112/blms/12.3.161;
//   Gleba & Harris, “The first plant bast fibre technology”, Archaeol. Anthropol. Sci. 11 (2018) 2329–2346, doi:10.1007/s12520-018-0677-8.
// Works named in refs but not listed above (Ascher, Hunter, Pye, Lave & Wenger, Ogilvie, museum records) are pointers for
//   the lesson writers; check chapter and page before quoting.
// Communities: patterns that belong to families, clans or courts are discussed only as far as museums or the communities
//   themselves publish them. The simulations use invented motifs, and living makers are named by their own names.
// Landmark papers (kind 'Paper'): every DOI was read back from Crossref (api.crossref.org), December 2026.
export default {
  collection: 'craft',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Thinking with materials',
      summary: String.raw`A crafted thing is an answer to four questions: what is it made of, which tools shaped it, what did the hand decide, and what is it for? This chapter gives a vocabulary that works for a basket, a bowl and a door alike. It looks at risk, at order, at measuring without numbers, and at the makers whom museum labels forget.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'Reading a made object: material, tool, hand, use', deps: [], refs: ['Adamson, introduction'],
          pic: 'Turn an unlabelled object and mark the traces you see: throwing rings, a seam, a saw line, wear. Each mark rules some ways of making in or out. Then compare your reading with the museum record.' },
        { num: '1.2', kind: 'Concept', name: 'Four ways to give form: take off, add, move, join', deps: ['craft-1.1'], refs: ['McCreight, “Shaping”'],
          pic: 'Make the same cup by carving, coiling, hammering and stave-building. Compare waste, time, joints and weak spots, and find which material refuses which way.' },
        { num: '1.3', kind: 'Principle', name: 'Workmanship of risk and of certainty (Pye)', deps: ['craft-1.2'], refs: ['Pye, The Nature and Art of Workmanship', 'Adamson'],
          pic: 'Cut a line freehand, along a ruler and in a jig. The spread of errors shrinks at each step while the freedom to change course goes. Place twelve real tools on the scale and defend your order.' },
        { num: '1.4', kind: 'Method', name: 'Measuring without numbers: span, string and dividers', deps: ['craft-1.3'], refs: ['Hoadley'],
          pic: 'Lay out a box with only a hand span, a knotted string and dividers, then change the hand. Every size changes but the fit stays. Find out when such a workshop fails: two makers, one joint.' },
        { num: '1.5', kind: 'Method', name: 'The order of work and the point of no return', deps: ['craft-1.2'], refs: ['Binns, ch. VIII–XVII'],
          pic: 'Drag the steps of a jug, a shirt and a chair into an order. Swapped steps show their price: a handle cracks, a seam is trapped. Mark the last moment at which each mistake can still be undone.' },
        { num: '1.6', kind: 'Method', name: 'The test piece: change one thing at a time', deps: ['craft-1.5', 'stat-13.8'], refs: ['Rhodes, on testing'],
          pic: 'Plan six test tiles or six swatches to find why a batch failed. Change two things at once and the answer stays open; change one and it closes. Then try a grid that tests two causes together.' },
        { num: '1.7', kind: 'Phenomenon', name: 'Skeuomorphs: one material dressed as another', deps: ['craft-1.1'], refs: ['Adamson, “Material”'],
          pic: 'Sort real museum pieces: clay with false rivets, stone with carved lashings, plastic with stitched seams. For each, decide whether the borrowed detail still does a job, then remove it and test the object.' },
        { num: '1.8', kind: 'Phenomenon', name: 'Why the label says “maker unknown”', deps: ['craft-1.1'], refs: ['Adamson, “Amateur”'],
          pic: 'Count named makers by material and region in the Met Open Access table. Then change the counting rule and see how workshops, women and colonised peoples drop out of the record.' },
        { num: '1.9', kind: 'Paper', name: 'The Textility of Making', paper: { authors: 'Tim Ingold', year: 2010, title: 'The textility of making', venue: 'Cambridge Journal of Economics 34 (1): 91–102', doi: '10.1093/cje/bep042' }, introduces: [],
          deps: ['craft-1.3', 'craft-1.5'], refs: [],
          pic: 'Weave a virtual basket twice: once to a fixed drawing, once by answering each rod as it bends. Then score the steps of four real crafts as planned, found or both. See where Ingold’s claim, that makers follow materials rather than impose form, is strong and where it strains.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Fibre into yarn',
      summary: String.raw`Most fibres are short and weak alone. Twist presses them together until friction makes one long thread. This chapter goes from the plant and the sheep to the spindle and the plied yarn. It ends with some of the oldest threads we have found, and with a dog that was kept for its wool.`,
      items: [
        { num: '2.1', kind: 'Concept', name: 'Fibre families: stem, seed, leaf, hair, silk', deps: [], refs: ['Kadolph & Marcketti, “Natural fibers”'],
          pic: 'Compare flax, cotton, raffia, wool, alpaca, silk and nylon under a virtual microscope. Use length, scales, twist and cross-section to name three unknown fibres, and note which pairs one clue cannot separate.' },
        { num: '2.2', kind: 'Phenomenon', name: 'Moisture regain: why wool feels dry when damp', deps: ['craft-2.1'], refs: ['Kadolph & Marcketti, “Textile fibers and their properties”'],
          pic: 'Raise the humidity and weigh equal tufts of cotton, wool, silk and polyester. Regain climbs at very different rates. Then buy a bale by weight and find how much of the price is water.' },
        { num: '2.3', kind: 'Method', name: 'Preparing fibre: retting, scutching, carding, combing', deps: ['craft-2.1', 'craft-1.5'], refs: ['Barber, Prehistoric Textiles, ch. 1'],
          pic: 'Ret flax for a chosen number of days: too few and the bark clings, too many and the fibre rots. Then card or comb wool and watch the alignment decide between a lofty and a smooth yarn.' },
        { num: '2.4', kind: 'Principle', name: 'Twist turns grip into strength', deps: ['craft-2.3', 'solid-1.3'], refs: ['Kadolph & Marcketti, “Yarn processing”'],
          pic: 'Add twist to a bundle of short fibres and pull. At first fibres slip out, later they are too slanted to carry load and break. Find the best twist, then shorten the fibres and find it again.' },
        { num: '2.5', kind: 'Definition', name: 'S-twist and Z-twist', deps: ['dg-2.5', 'craft-2.4'], refs: ['Emery, “Fabric elements”'],
          pic: 'Turn a yarn round, view it in a mirror and hang it upside down. Only the mirror changes S into Z. Then sort photographs of real yarns and learn to spot a flipped picture.' },
        { num: '2.6', kind: 'Definition', name: 'Yarn count: tex, denier and the hank systems', deps: ['craft-2.4'], refs: ['Kadolph & Marcketti, “Yarn classification”'],
          pic: 'Weigh a measured length of yarn and read its size in tex, denier and cotton count. One scale rises as the yarn thins, the other falls. Put five yarns with mixed labels in order from thin to thick.' },
        { num: '2.7', kind: 'Invention', name: 'The drop spindle and its whorl', deps: ['craft-2.4', 'mech-2.9', 'tech-1.9'], refs: ['Barber, Prehistoric Textiles, ch. 2'],
          pic: 'Choose the weight and width of a whorl and flick it. A heavy one snaps fine thread; a small light one spins fast but stops soon. Match clay whorls of several sizes to the thread they could have made.' },
        { num: '2.8', kind: 'Principle', name: 'Plying: a balanced yarn hangs still', deps: ['craft-2.5', 'solid-5.1'], refs: ['Emery, “Fabric elements”'],
          pic: 'Fold a twisted single back on itself and it plies by its own spring. Set the ply twist against the single twist and let the skein hang. It rotates left, right or not at all; tune it to rest.' },
        { num: '2.9', kind: 'Method', name: 'Splicing before spinning: thread in ancient Egypt', deps: ['craft-2.3', 'craft-2.5'], refs: ['Gleba & Harris 2018', 'Barber, Prehistoric Textiles, ch. 2'],
          pic: 'Join strips of flax end to end, then twist them, and compare with drawn spinning. Look for the joins and the change in thickness, and decide which method made each of six simulated threads.' },
        { num: '2.10', kind: 'Method', name: 'Reeling silk: one thread from many cocoons', deps: ['craft-2.1', 'craft-2.6'], refs: ['Kadolph & Marcketti, “Natural protein fibers”'],
          pic: 'Keep a reeled thread even while cocoons run out at random, by adding new ones in time. Watch the thickness trace as you work, then compare reeled silk with peace silk spun from opened cocoons.' },
        { num: '2.11', kind: 'Paper', name: 'Direct Evidence of Neanderthal Fibre Technology', paper: { authors: 'B. L. Hardy, M.-H. Moncel, C. Kerfant, M. Lebon, L. Bellot-Gurlet and N. Mélard', year: 2020, title: 'Direct evidence of Neanderthal fibre technology and its cognitive and behavioral implications', venue: 'Scientific Reports 10: 4889', doi: '10.1038/s41598-020-61839-w' }, introduces: [],
          deps: ['craft-2.5', 'craft-2.8'], refs: [],
          pic: 'Rebuild the six-millimetre cord fragment of Abri du Maras: twist three bundles one way and ply them the other. Undo either twist and it falls apart. Then sort the paper’s claims into seen, inferred and argued.' },
        { num: '2.12', kind: 'Paper', name: 'The Coast Salish Woolly Dogs', paper: { authors: 'Audrey T. Lin, Liz Hammond-Kaarremaa, Hsiao-Lei Liu, Chris Stantis, Iain McKechnie, Michael Pavel, Susan sa’hLa mitSa Pavel, Senaqwila Sen̓áḵw Wyss, Debra qwasen Sparrow, Karen Carr, … and Logan Kistler', year: 2023, title: 'The history of Coast Salish “woolly dogs” revealed by ancient genomics and Indigenous Knowledge', venue: 'Science 382 (6676): 1303–1308', doi: '10.1126/science.adi6549' }, introduces: [],
          deps: ['craft-2.1', 'craft-2.3'], refs: [],
          pic: 'Lay side by side what the pelt of the dog Mutton, its genome and Coast Salish weavers and elders each tell. Mark what only one source knows. Then test the old story that dogs vanished because trade blankets were cheap.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Rope, knots and basketry',
      summary: String.raw`Before the loom there was cord. A rope holds because its twists fight each other, and a knot holds because it squeezes itself. Baskets carry the same ideas into stiff stems and leaves. The chapter visits looped bags, Andean khipu, Māori and African weaving, and the geometry that makes a flat weave curve.`,
      items: [
        { num: '3.1', kind: 'Principle', name: 'Laid rope: twists that lock each other', deps: ['craft-2.8', 'dg-2.5'], refs: ['Emery, “Fabric elements”'],
          pic: 'Twist fibres into yarns, yarns into strands and strands into rope, choosing S or Z at each level. Let go of the end. Only alternating choices hold; the others open or kink.' },
        { num: '3.2', kind: 'Law', name: 'The capstan law: wraps multiply grip', deps: ['pma-8.6', 'solid-1.1'], refs: ['Maddocks & Keller 1987'],
          pic: 'Hold a heavy load with one finger by adding turns round a post. Each turn multiplies the holding power by the same factor. Wet the rope or polish the post and count the turns you now need.' },
        { num: '3.3', kind: 'Concept', name: 'Knots, bends, hitches and splices', deps: ['craft-3.1'], refs: ['Emery, “Interworked elements”'],
          pic: 'Pull sixteen fastenings and sort them by job: stop an end, join two ropes, hold a post. Remove the post or one rope and see which ones fall apart. That test separates the classes.' },
        { num: '3.4', kind: 'Phenomenon', name: 'Reef or granny? Small crossings decide', deps: ['craft-3.3', 'craft-3.2'], refs: ['Patil et al. 2020'],
          pic: 'Change one crossing at a time in a two-rope bend and pull. Count the places where the strands twist against each other. Predict which of reef, granny, thief and grief slips first, then test your order.' },
        { num: '3.5', kind: 'Method', name: 'Braids as moves: plaits, kumihimo and slings', deps: ['craft-3.1', 'alg-5.4a'], refs: ['Emery, “Plaiting”'],
          pic: 'Write a braid as a repeated move of strands on a round stand, as in Japanese kumihimo or an Andean sling braid. Change the move and see round, flat or hollow cord, and count the steps until each colour returns.' },
        { num: '3.6', kind: 'Concept', name: 'Looped bags without a loom: bilum and dilly bag', deps: ['craft-3.3'], refs: ['Emery, “Looping”', 'Seiler-Baldinger'],
          pic: 'Loop one thread into a bag as makers do in Papua New Guinea and in Aboriginal Australia. The whole thread must pass through each loop, so short lengths are added as you go. Cut one loop, then one mesh of a knotted net, and see how far each hole runs.' },
        { num: '3.7', kind: 'Concept', name: 'Coiled, twined, plaited: three kinds of basket', deps: ['craft-3.5'], refs: ['Emery', 'Seiler-Baldinger'],
          pic: 'Build the same bowl by sewing a coil, twining wefts round stakes and plaiting strips. Name the method of real baskets from the Pomo, the Gullah Geechee, Rwanda and the Philippines by looking at base and rim.' },
        { num: '3.8', kind: 'Theorem', name: 'Three-way weave: pentagons make it a dome', deps: ['craft-3.7', 'top-11.17', 'dg-6.7'], refs: ['Emery, “Plaiting”'],
          pic: 'Weave strips in three directions with six-sided holes and the sheet lies flat. Swap in five-sided holes and it curves like a ball; sevens make a saddle. Close a ball from fives and sixes and count: there are always twelve fives.' },
        { num: '3.9', kind: 'Principle', name: 'Harvest rules as craft knowledge: harakeke', deps: ['craft-3.7', 'soc-8.4'], refs: ['Manaaki Whenua, harakeke and Māori weaving'],
          pic: 'Cut leaves from a simulated New Zealand flax bush for ten years. Take the outer leaves and leave the centre shoot and its “parents”, as Māori weavers teach, or cut freely. Compare supply, and read why the rule is more than ecology.' },
        { num: '3.10', kind: 'Method', name: 'Making a khipu: ply, hang, colour, knot', deps: ['craft-3.3', 'elem-2.5'], refs: ['Ascher & Ascher, Mathematics of the Incas'], pic: 'Make a small khipu in order: ply a cord to the left or right, hang it in front of or behind the main cord, choose its colour and place in the row, then tie the knots. Mark which of these choices scholars can read today, which are argued about and which are not known.' },
        { num: '3.11', alias: 'elem-2.6', name: 'The Ancient Quipu, a Peruvian Knot Record' },
        { num: '3.12', kind: 'Paper', name: 'Topological Mechanics of Knots and Tangles', paper: { authors: 'Vishal P. Patil, Joseph D. Sandt, Mathias Kolle and Jörn Dunkel', year: 2020, title: 'Topological mechanics of knots and tangles', venue: 'Science 367 (6473): 71–75', doi: '10.1126/science.aaz0135' }, introduces: ['craft-3.4'],
          deps: ['craft-3.2', 'craft-3.3'], refs: [],
          pic: 'Count crossings, twist fluctuations and circulation on a drawn bend, as the authors did with fibres that change colour under strain. Use the counts to rank six bends and compare with the paper’s order.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Weaving on the loom',
      summary: String.raw`A loom does one clever thing: it holds one set of threads tight and lifts many of them at once. From that come plain weave, twill, satin and every patterned cloth. You will draw a weave as a grid, program it, and test whether it is really one cloth. The chapter also weaves without shafts, on turning cards. Then you meet looms and weavers from the Andes to Ghana, India and the Navajo Nation.`,
      items: [
        { num: '4.1', kind: 'Invention', name: 'Warp, weft and the heddle', deps: ['tech-1.9'], refs: ['Emery, “Interlacing”', 'Kadolph & Marcketti, “Weaving”'],
          pic: 'Darn the weft over and under by hand, then tie every second warp to a rod and lift them together. Compare the number of moves per row, and find why the second opening needs a different trick.' },
        { num: '4.2', kind: 'Concept', name: 'Looms compared: backstrap, weights, pit, frame', deps: ['craft-4.1'], refs: ['Barber, Prehistoric Textiles, ch. 3'],
          pic: 'Weave the same band on an Andean backstrap loom, a warp-weighted loom, an Indian pit loom and a West African strip loom. Who or what holds the tension? See how the answer fixes width, length and whether you can move house.' },
        { num: '4.3', kind: 'Method', name: 'Tablet weaving and sprang: cloth from turning threads', deps: ['craft-4.1', 'craft-2.5'], refs: ['Barber, Prehistoric Textiles, ch. 3'],
          pic: 'Turn a pack of four-holed cards forward or back and pass the weft each time. The warps twist into cords and draw the pattern, while a spare twist piles up behind the pack; find when to reverse. Then twist fixed threads by sprang and see the lower half copy your moves as a mirror.' },
        { num: '4.4', kind: 'Method', name: 'The drawdown: a weave as a grid', deps: ['craft-4.1'], refs: ['Emery, “Interlacing”'],
          pic: 'Colour squares where the warp lies on top and see the cloth from both sides. Look for long floats that will snag, then turn the grid over and find which weaves look the same on the back.' },
        { num: '4.5', kind: 'Algorithm', name: 'Threading, tie-up, treadling: weaving as a program', deps: ['craft-4.4', 'tech-8.6'], refs: ['Digital Archive of Documents on Weaving, Arizona'],
          pic: 'Set which shaft each warp uses and which shafts each pedal lifts, and the cloth appears row by row. Rebuild a draft from an old public-domain pattern book with as few shafts as you can.' },
        { num: '4.6', kind: 'Concept', name: 'Plain weave, twill and satin', deps: ['craft-4.4', 'solid-1.6'], refs: ['Kadolph & Marcketti, “Basic weaves”'],
          pic: 'Shift the crossing by one, two or three threads per row. Compare shine, drape, snagging and tear strength of the three families, and find which weave can pack the most thread into a centimetre.' },
        { num: '4.7', kind: 'Theorem', name: 'When does a regular satin exist?', deps: ['craft-4.6', 'nt-1.3'], refs: ['Grünbaum & Shephard 1980'],
          pic: 'Choose the number of shafts n and the step s. A satin works only if s and n share no factor and s is not 1 or n − 1. Find the sizes, below ten, for which no regular satin exists.' },
        { num: '4.8', kind: 'Algorithm', name: 'Does the cloth hang together?', deps: ['craft-4.4', 'algo-8.15'], refs: ['Clapham 1980', 'Grünbaum & Shephard 1980'],
          pic: 'Draw any grid of overs and unders and try to lift some threads clean off. A sorting test finds a loose layer if there is one. Then change as few squares as you can to lock a loose layer in.' },
        { num: '4.9', kind: 'Phenomenon', name: 'Colour-and-weave effects: houndstooth from stripes', deps: ['craft-4.6', 'psych-6.3'], refs: ['Kadolph & Marcketti'],
          pic: 'Set the colour order of warp and weft and the weave separately. Dogtooth, pinstripe and log cabin come from the same few threads. Predict the picture before the cloth is shown.' },
        { num: '4.10', kind: 'Method', name: 'Tapestry, brocade and the slit problem', deps: ['craft-4.2', 'craft-4.6'], refs: ['Emery, “Compound weaves”'],
          pic: 'Weave a colour block with wefts that turn back at the edge. A steep edge leaves a slit. Close it by dovetailing, interlocking or stepping, and compare a Kilim, a Navajo (Diné) blanket and an Andean tunic.' },
        { num: '4.11', kind: 'Method', name: 'Pile and the knotted carpet', deps: ['craft-4.10', 'craft-3.3'], refs: ['Emery, “Pile”'],
          pic: 'Tie symmetric and asymmetric knots in rows and choose the density. Work out the days one weaver needs at a set pace. Use the Pazyryk carpet, with about 3,600 knots in a square decimetre, as your test case.' },
        { num: '4.12', kind: 'Concept', name: 'Strip cloth and named patterns: kente and aso oke', deps: ['craft-4.9', 'craft-4.2'], refs: ['The Met Open Access, kente records'],
          pic: 'Weave narrow strips and shift them against each other when you sew. The checkerboard appears only with exact beating. Compare Asante and Ewe cloths and Yoruba aso oke, and see what a printed copy keeps and loses.' },
        { num: '4.13', kind: 'Paper', name: 'Satins and Twills: The Geometry of Fabrics', paper: { authors: 'Branko Grünbaum and Geoffrey C. Shephard', year: 1980, title: 'Satins and Twills: An Introduction to the Geometry of Fabrics', venue: 'Mathematics Magazine 53 (3): 139–161', doi: '10.1080/0025570X.1980.11976845' }, introduces: [],
          deps: ['craft-4.7', 'art-9.9'], refs: [],
          pic: 'Hunt for fabrics in which every thread plays the same part. Build candidates from a step rule, test each for symmetry and for falling apart, and compare your list for small sizes with the paper.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Loops, stitches and seams',
      summary: String.raw`Knitted cloth is one long thread bent into loops, so it stretches, curls and runs. Other makers bind fibres without any thread at all, or cover a cloth with stitches that carry memory and belonging. The chapter covers knitting, crochet, lace, felt, embroidery, quilts and the cut of a garment.`,
      items: [
        { num: '5.1', kind: 'Concept', name: 'Knit and purl are one loop seen from two sides', deps: ['craft-2.4', 'craft-4.4'], refs: ['Kadolph & Marcketti, “Knitting”', 'Dillmont, “Knitting”'],
          pic: 'Place knit and purl stitches on a grid and turn the fabric over. Rib springs back, garter lies flat and stocking stitch curls. Find the pattern that curls least, then drop one stitch and watch how far the ladder runs.' },
        { num: '5.2', kind: 'Phenomenon', name: 'Why knitting stretches though the yarn does not', deps: ['craft-5.1', 'solid-1.3'], refs: ['Poincloux et al. 2018'],
          pic: 'Pull a net of loops of fixed length. The loops change shape, not length, until they jam. Give the yarn more or less bending stiffness and read the force curve. Then swap in a woven piece of the same yarn and find where its stretch comes from.' },
        { num: '5.3', kind: 'Method', name: 'Gauge: a small swatch predicts a sweater', deps: ['craft-5.1', 'craft-1.6', 'stat-1.3'], refs: ['Dillmont, “Knitting”'],
          pic: 'Knit a swatch, count the stitches and scale up. An error of half a stitch grows into centimetres at the chest. Try a larger swatch, a washed one and one measured at the edge, and compare the errors.' },
        { num: '5.4', kind: 'Method', name: 'Shaping: increases, decreases and the turned heel', deps: ['craft-5.3', 'dg-6.7'], refs: ['Dillmont, “Knitting”'],
          pic: 'Add or remove stitches at chosen spots and watch the sheet cup, cone or ruffle. Turn a sock heel with short rows, then find the increase rule that keeps a round shawl flat.' },
        { num: '5.5', kind: 'Method', name: 'Crochet and the hyperbolic plane', deps: ['craft-5.4', 'dg-11.10'], refs: ['Henderson & Taimina 2001'],
          pic: 'Crochet round and round, adding one stitch in every N. A small N gives wild frills. Lay straight lines on the piece, look for a triangle with thin corners, and estimate the curvature from your N.' },
        { num: '5.6', kind: 'Concept', name: 'Lace: a fabric designed around its holes', deps: ['craft-5.1', 'craft-3.5'], refs: ['Dillmont, “Pillow lace”'],
          pic: 'Swap and twist pairs of bobbins to make a ground, or cut and rebind cloth for needle lace. Find how few moves give a stable net, and sort samples from Croatia, Brazil, Paraguay and Sri Lanka by method.' },
        { num: '5.7', kind: 'Phenomenon', name: 'Felting: scales that ratchet and never let go', deps: ['craft-2.1'], refs: ['Kadolph & Marcketti, “Natural protein fibers”'],
          pic: 'Shake wool fibres that slide more easily one way than the other. They creep root-first and tangle for good. Change heat, soap, rubbing and fibre type, and explain both the Mongolian ger cover and the ruined jumper.' },
        { num: '5.8', kind: 'Concept', name: 'A grammar of stitches', deps: ['craft-4.4'], refs: ['Dillmont, “Embroidery”'],
          pic: 'Steer the needle through running, back, chain, satin and cross stitch, turning the cloth over as you go. Compare thread used, strength and what the back wastes. Then deduce the stitch from the back alone.' },
        { num: '5.9', kind: 'Concept', name: 'Stitched belonging: tatreez, paj ntaub, suzani', deps: ['craft-5.8', 'craft-1.8'], refs: ['Museum records with place and date'],
          pic: 'Compare dated pieces from Palestine, from Hmong communities and from Uzbekistan side by side. Tag stitch, layout and what the makers say. Then test the claim that a pattern always tells the village, and count the exceptions.' },
        { num: '5.10', kind: 'Method', name: 'Quilts and piecing: Gee’s Bend, ralli, kantha', deps: ['craft-5.8', 'art-9.9'], refs: ['Emery, “Accessory stitches”'],
          pic: 'Cut a set of worn clothes and piece a top with the least waste. Compare a repeated block with the free layouts of the Gee’s Bend quilters in Alabama. Then stitch through the layers and find the spacing that stops them shifting.' },
        { num: '5.11', kind: 'Method', name: 'Cutting cloth: grain, bias and zero waste', deps: ['craft-4.6', 'solid-1.6'], refs: ['Kadolph & Marcketti'],
          pic: 'Turn a skirt panel on the cloth and hang it. On the bias it stretches and clings. Then lay out a kimono, a sari, a poncho and a tailored jacket, and compare the scraps left on the floor.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Dye, resist and print',
      summary: String.raw`Colour must reach the fibre, stay there, and stay away from where it is not wanted. Indigo, madder, cochineal and purple each solve this in a different way. Resist methods from Java, Nigeria, Japan, India and Central Asia then turn the empty places into pattern, and carved blocks repeat it by the metre.`,
      items: [
        { num: '6.1', kind: 'Principle', name: 'Which dye holds which fibre?', deps: ['craft-2.1', 'pchem-11.6', 'pchem-11.1'], refs: ['Kadolph & Marcketti, “Dyeing and printing”'],
          pic: 'Dip a strip of six fibres in one dye bath and rinse. Some keep the colour, some let go. Change the acid and the salt, and match dye classes to fibres until one bath colours only one stripe.' },
        { num: '6.2', kind: 'Method', name: 'Mordants: one root, many colours', deps: ['craft-6.1'], refs: ['Rubia and alum in dyers’ manuals', 'Kadolph & Marcketti'],
          pic: 'Print alum, iron and a mix on cloth, then dye everything in one madder bath. Red, purple and brown appear together. Take the mordant away, wash the cloth and see what stays.' },
        { num: '6.3', kind: 'Phenomenon', name: 'Indigo: green in the vat, blue in the air', deps: ['craft-6.1', 'pchem-8.7'], refs: ['Kadolph & Marcketti, “Vat dyes”'],
          pic: 'Run a vat by keeping oxygen low and the bath alkaline. Dip, lift and let the air work. Compare one long dip with eight short ones for depth and for rubbing off, and rescue a vat that has turned blue.' },
        { num: '6.4', kind: 'Concept', name: 'Colour from insects and sea snails', deps: ['craft-6.2', 'craft-6.3'], refs: ['Barber, Prehistoric Textiles, ch. 10'],
          pic: 'Work out how many cochineal insects or murex snails colour one garment, with the uncertainty shown. Then compare Mediterranean killing with the Mixtec way in Oaxaca, where the snail is milked and put back.' },
        { num: '6.5', kind: 'Model', name: 'Light fastness: how colours leave a cloth', deps: ['craft-6.1', 'kin-1.5', 'kin-7.1'], refs: ['Kadolph & Marcketti, “Dyeing and printing”'],
          pic: 'Give a museum a light budget and choose which dyed cloths to show and for how long. Weak yellows fade first, so a green leaf turns blue. Use a blue-wool scale to read the dose already spent.' },
        { num: '6.6', kind: 'Method', name: 'Resist: pattern where the dye cannot go', deps: ['craft-6.3'], refs: ['Emery', 'Seiler-Baldinger, “Resist”'],
          pic: 'Block cloth with a tie, a fold, a stitch, wax or paste, then dye and open it. Sort real cloths by the edge of their pattern. Reverse the order of two dye baths and see why light comes first.' },
        { num: '6.7', kind: 'Method', name: 'Batik in Java: wax, crackle and forbidden motifs', deps: ['craft-6.6'], refs: ['UNESCO, Indonesian batik'],
          pic: 'Draw wax lines by canting or stamp, then dye, scrape and wax again. Plan the fewest baths for a three-colour cloth. Read how courts in Yogyakarta and Surakarta kept some designs to themselves, and what that means for copies.' },
        { num: '6.8', kind: 'Method', name: 'Shibori, bandhani, adire: fold it, tie it, stitch it', deps: ['craft-6.6', 'art-9.4'], refs: ['Seiler-Baldinger, “Resist”'],
          pic: 'Choose folds and ties and predict the opened cloth. The folds act as mirrors, so the symmetry is known in advance. Then work backwards: find the folds behind samples from Arimatsu, Gujarat and Abeokuta.' },
        { num: '6.9', kind: 'Method', name: 'Ikat: dye the thread before the cloth', deps: ['craft-6.6', 'craft-4.1'], refs: ['Emery', 'Seiler-Baldinger, “Ikat”'],
          pic: 'Tie and dye the warp, then weave with small slips between threads. The picture gets its feathered edge. Dye the weft as well, as in Patan patola or Bali’s geringsing, and see how small the error must now be.' },
        { num: '6.10', kind: 'Method', name: 'Block, stamp and stencil: ajrakh, adinkra, katazome', deps: ['craft-6.6', 'craft-6.2'], refs: ['Crafts Museum, Delhi, on ajrakh', 'Museum records of adinkra and katazome'],
          pic: 'Print resist and mordant with separate blocks, then dye in indigo and madder. Set the order so that each colour lands in its own place, and keep the blocks in register along the cloth. Compare ajrakh from Sindh and Kutch, stamped adinkra from Ghana and Japanese rice-paste stencils, using invented motifs.' },
        { num: '6.11', kind: 'Method', name: 'Bogolanfini: painting with iron mud', deps: ['craft-6.2'], refs: ['National Museum of Natural History, on Nakunte Diarra'],
          pic: 'Soak cloth in leaf dye, paint the ground with fermented mud and wash. The light figure is what you leave out. Follow the step order of Bamana artists in Mali, such as Nakunte Diarra, then change one step and see what fails.' },
        { num: '6.12', kind: 'Principle', name: 'Water, workers and the price of a colour', deps: ['craft-6.1', 'tech-10.8'], refs: ['Kadolph & Marcketti, “Environmental sustainability”'],
          pic: 'Compare a natural and a synthetic bath by land, water, heat, salt and waste. “Natural” does not win every column. Change yield, reuse of the bath and treatment, and decide what a fair label should say.' },
        { num: '6.13', kind: 'Paper', name: 'Early Pre-Hispanic Use of Indigo Blue in Peru', paper: { authors: 'Jeffrey C. Splitstoser, Tom D. Dillehay, Jan Wouters and Ana Claro', year: 2016, title: 'Early pre-Hispanic use of indigo blue in Peru', venue: 'Science Advances 2 (9): e1501623', doi: '10.1126/sciadv.1501623' }, introduces: [],
          deps: ['craft-6.3', 'waves-4.15'], refs: [],
          pic: 'Act as the lab: take tiny samples of the Huaca Prieta cottons and match them to reference curves. Decide how many samples you need before you claim blue dye 6,000 years ago, and what a dirty bench would do.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Clay and the potter’s hands',
      summary: String.raw`Clay can be pushed into any shape and will stay there. That is rare. This chapter asks why, and follows the lump through mixing, building, throwing, drying and decorating. Potters on every continent have solved the same problems with different hands, wheels and additions.`,
      items: [
        { num: '7.1', kind: 'Concept', name: 'Plasticity: plates, water and yield', deps: ['pchem-11.2', 'solid-4.5'], refs: ['Rhodes, “Clay”', 'Binns, ch. IV'],
          pic: 'Slide clay plates past each other on films of water. Too dry and they crack, too wet and they flow. Roll coils and bend them round a finger to find the workable range of three clays.' },
        { num: '7.2', kind: 'Method', name: 'Clay bodies: earthenware, stoneware, porcelain', deps: ['craft-7.1', 'pchem-6.11'], refs: ['Rhodes, “Clay bodies”', 'Cox, ch. II'],
          pic: 'Mix clay, flux and filler on a triangle chart. Read off how it throws, shrinks and what heat it needs. Find a place that throws well and still turns glassy, and see why porcelain sits near the edge.' },
        { num: '7.3', kind: 'Method', name: 'Temper: grit, shell, straw and crushed pots', deps: ['craft-7.1', 'mat-5.3'], refs: ['Rhodes, “Clay bodies”', 'Tite et al. 2001'],
          pic: 'Stir sand, shell, plant fibre or grog into clay and make the same cooking pot. Too little and the wall cracks as it dries; too much and it will not coil. Find the workable window for each temper, then learn why shell needs a low fire: fired too hot, it swells later in damp air.' },
        { num: '7.4', kind: 'Method', name: 'Pinch, coil and slab', deps: ['craft-7.1', 'craft-1.5'], refs: ['Binns, ch. VIII', 'Cox, ch. III'],
          pic: 'Raise a wall by coils and choose when to pause. Too fast and it sags under its own weight. Compare your steps with large jars built by women potters in Sejnane in Tunisia, among the Gbari of Nigeria and in Pueblo villages.' },
        { num: '7.5', kind: 'Method', name: 'Throwing: centre, open, pull', deps: ['craft-7.1', 'mech-2.9'], refs: ['Binns, ch. IX', 'Cox, ch. VI'],
          pic: 'Control hand position and wheel speed as the wall rises. Off-centre clay wobbles more with height, and badly wedged clay tears. Learn to slow the wheel as the rim widens, and find the thinnest wall that stands.' },
        { num: '7.6', kind: 'Concept', name: 'Slow wheel, kick wheel, no wheel', deps: ['craft-7.5', 'craft-7.4', 'tech-2.2'], refs: ['Rhodes', 'Cox, ch. I'],
          pic: 'Look for the marks that tell a wheel-thrown pot from a coiled pot finished on a turning base. Spiral ridges alone are not proof. Sort simulated X-ray pictures by the slant of their pores, and keep a pile for “cannot tell”.' },
        { num: '7.7', kind: 'Phenomenon', name: 'Drying: shrinkage, warping and torn joints', deps: ['craft-7.1', 'pchem-10.2'], refs: ['Cox, ch. IX', 'Rhodes, “Drying and firing”'],
          pic: 'Dry a plate, a mug with a handle and a thick tile. Water leaves the edge first and pulls. Then join a damp handle to a dry mug. Slow and even out the drying until every piece survives.' },
        { num: '7.8', kind: 'Method', name: 'Slip casting: a few drops make mud pour', deps: ['craft-7.2', 'pchem-11.10', 'fluid-7.10'], refs: ['Binns, ch. VI–VII, XIII'],
          pic: 'Add a drop of deflocculant and stiff clay runs like cream; add too much and it stiffens again. Pour it in a plaster mould, choose the time and pour out. The wall grows quickly at first, then ever slower.' },
        { num: '7.9', kind: 'Concept', name: 'A pot that pours: lid, handle and spout', deps: ['craft-7.5', 'craft-7.7', 'pchem-11.9'], refs: ['Binns', 'Cox, ch. VI'],
          pic: 'Build a teapot from parts of equal dampness. Move the handle, set the height of the spout and shape its lip. Fill it, tilt it and see whether it overflows, dribbles or tires the wrist. Leave out the air hole in the lid and explain why the stream gulps.' },
        { num: '7.10', kind: 'Concept', name: 'Burnish, slip and sgraffito: colour before glaze', deps: ['craft-7.7'], refs: ['Cox, ch. XIII', 'Rhodes'],
          pic: 'Rub leather-hard clay with a stone and watch the plates line up and shine. Then coat, scratch or trail slip. Choose the moment: too wet smears, too dry flakes. Compare Nubian, Moche and English slipware surfaces.' },
        { num: '7.11', kind: 'Paper', name: 'How Can Ten Fingers Shape a Pot?', paper: { authors: 'Enora Gandon, Reinoud J. Bootsma, John A. Endler and Leore Grosman', year: 2013, title: 'How Can Ten Fingers Shape a Pot? Evidence for Equivalent Function in Culturally Distinct Motor Skills', venue: 'PLoS ONE 8 (11): e81614', doi: '10.1371/journal.pone.0081614' }, introduces: [],
          deps: ['craft-7.5'], refs: [],
          pic: 'Compare the hand positions of French and Indian potters who threw the same shapes. Try to tell the group from the hands, then from the pots alone. Find what differs, what does not, and what a small sample allows you to say.' },
        { num: '7.12', kind: 'Paper', name: 'Early Pottery at 20,000 Years Ago in Xianrendong', paper: { authors: 'Xiaohong Wu, Chi Zhang, Paul Goldberg, David Cohen, Yan Pan, Trina Arpin and Ofer Bar-Yosef', year: 2012, title: 'Early Pottery at 20,000 Years Ago in Xianrendong Cave, China', venue: 'Science 336 (6089): 1696–1700', doi: '10.1126/science.1218643' }, introduces: [],
          deps: ['craft-7.4', 'tech-1.7'], refs: [],
          pic: 'Place sherds and dated bones in the cave layers and see whether the pots must be as old as the bones. Disturb one layer and watch the claim weaken. Then ask what hunters wanted pots for, long before farming.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Fire, glaze and kiln',
      summary: String.raw`Fire turns mud into stone. Then a thin coat of glass can seal it, colour it or ruin it. You will steer a kiln by heat and by air, build a glaze from oxides, and learn why glazes run and craze. Celadon, tenmoku, lustre and the black pots of Greece and New Mexico show how much depends on oxygen, and blue-and-white shows how one mineral linked Iran, China, Turkey and the Netherlands.`,
      items: [
        { num: '8.1', kind: 'Phenomenon', name: 'What happens to clay as it heats', deps: ['craft-7.7', 'tech-1.7'], refs: ['Rhodes, “Drying and firing”', 'Binns, ch. XVII'],
          pic: 'Drive a kiln from room heat to 1,300 °C and watch weight, size and strength. Go slowly where water leaves and where quartz jumps in size. Break a pot at each danger point, then write a schedule that saves it.' },
        { num: '8.2', kind: 'Principle', name: 'Heatwork: cones bend to time and temperature', deps: ['craft-8.1', 'mat-2.7'], refs: ['Rhodes, “Kilns and firing”', 'Binns, ch. XVII'],
          pic: 'Fire the same cone fast and slow. It bends at a higher temperature when you hurry. Trade hours against degrees until two kilns give the same pot, and see why a thermometer alone misleads.' },
        { num: '8.3', kind: 'Concept', name: 'Bonfire, updraught, dragon kiln: ways to hold heat', deps: ['craft-8.1', 'thermo-9.6'], refs: ['Rhodes, Kilns', 'Cox, ch. XV'],
          pic: 'Load and stoke a bonfire, an updraught kiln, a long climbing dragon kiln and an electric box. Compare fuel per pot, top heat and hot spots. Place each ware where its own glaze will work.' },
        { num: '8.4', kind: 'Principle', name: 'Oxidation and reduction: colour by air supply', deps: ['craft-8.1', 'pchem-7.16'], refs: ['Rhodes, “Kiln atmospheres”'],
          pic: 'Close the damper and starve the flame. Iron goes from amber to grey-green, copper from green to red. Let the air back in at different moments and find when the colour is sealed in.' },
        { num: '8.5', kind: 'Method', name: 'Black on black: Attic vases and San Ildefonso', deps: ['craft-8.4', 'craft-7.10'], refs: ['The Met Open Access, Maria Martinez records', 'Rhodes'],
          pic: 'Use one clay and two surfaces. Fire with air, then smoke, then air again for a Greek vase; smother the fire for the ware of Maria and Julian Martinez. Change one step and explain what went wrong.' },
        { num: '8.6', kind: 'Principle', name: 'Glaze is glass: former, flux and stiffener', deps: ['mat-8.9', 'pchem-6.8', 'craft-7.2'], refs: ['Rhodes, “Glazes”', 'Binns, ch. XV'],
          pic: 'Mix silica, alumina and flux and melt the mix on a slope. Two powders that will not melt alone melt together. Too much flux runs off the pot, too little stays dry. Find a wood-ash and clay mix that behaves.' },
        { num: '8.7', kind: 'Method', name: 'The Seger formula: comparing glazes by unity', deps: ['craft-8.6'], refs: ['Rhodes, “Glaze calculations”', 'Glazy'],
          pic: 'Turn a recipe in grams into oxides in moles, with the fluxes set to one. Two recipes from different powders can be the same glaze. Replace a feldspar you cannot buy, then move silica and alumina and find the border between matt and gloss.' },
        { num: '8.8', kind: 'Phenomenon', name: 'Crazing and shivering: glaze and body in a tug', deps: ['craft-8.6', 'solid-1.11'], refs: ['Binns, ch. XV, part V', 'Rhodes, “Glaze flaws”'],
          pic: 'Cool a glazed pot and set how much each layer shrinks. Glaze in tension crazes, glaze in strong compression flakes. Aim for gentle compression, then break the rule on purpose for a crackle like Ge ware.' },
        { num: '8.9', kind: 'Concept', name: 'Celadon, tenmoku, lustre: small things make colour', deps: ['craft-8.4', 'craft-8.6', 'waves-6.5'], refs: ['Rhodes, “Glaze colour”'],
          pic: 'Change iron, bubbles, thickness and cooling in one glaze. Move from pale Longquan and Goryeo green to black and hare’s fur. Then add a metal film for lustre and tilt it to separate pigment from structure.' },
        { num: '8.10', kind: 'Method', name: 'When the fire glazes: ash, salt and raku', deps: ['craft-8.6', 'craft-8.3', 'craft-8.8'], refs: ['Rhodes, on salt glazes'],
          pic: 'Place pots in a simulated kiln and let flying ash or salt vapour glaze the side it meets. Turn and shield them to steer the marks. Then pull a red-hot raku bowl out: an open, gritty body lives, a dense one breaks. Keep the Raku family’s tea bowls apart from modern smoke-fired raku.' },
        { num: '8.11', kind: 'Concept', name: 'Under or over the glaze: cobalt blue and enamels', deps: ['craft-8.9', 'craft-8.8'], refs: ['The Met Open Access, blue-and-white ceramics'],
          pic: 'Paint a dish with six colours, under or over the glaze, and choose the firing. Cobalt survives the hot fire; most bright colours burn out and need a second, cooler one. Then date and place dishes from Jingdezhen, Iznik, Arita and Delft by body, blue and motif, and trace who copied whom.' },
        { num: '8.12', kind: 'Principle', name: 'You cannot see a safe glaze: lead and leaching', deps: ['craft-8.7', 'pchem-7.12'], refs: ['WHO, lead in glazed pottery'],
          pic: 'Run simulated acid tests on glazed cups. Looks do not separate safe from unsafe. Choose a sampling plan for a workshop, and test what a family workshop needs to go lead-free: another frit, a hotter and more even kiln, and money for both.' },
        { num: '8.13', kind: 'Paper', name: 'Strength, Toughness and Thermal Shock of Old Pots', paper: { authors: 'M. S. Tite, V. Kilikoglou and G. Vekinis', year: 2001, title: 'Strength, Toughness and Thermal Shock Resistance of Ancient Ceramics, and Their Influence on Technological Choice', venue: 'Archaeometry 43 (3): 301–324', doi: '10.1111/1475-4754.00019' }, introduces: [],
          deps: ['craft-7.3', 'craft-8.1', 'mat-5.4'], refs: [],
          pic: 'Load pots with more or less temper and fire them low or high. Strength falls while toughness rises. Drop, knock and quench them in turn, then compare with what ancient cooks chose: some choices follow the numbers, others need another reason.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Wood: grain, joints and lacquer',
      summary: String.raw`Wood was alive, and it keeps moving. It is strong along the grain, weak across it, and it swells in one direction only. Good joints use these facts. The chapter goes from the split log and the sharp edge to pegged frames, glue and veneer, Chinese and Japanese joinery, bent chairs, sewn boats and lacquer.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'Grain: why wood splits one way', deps: ['mat-8.10', 'mat-1.5'], refs: ['Hoadley', 'Wood Handbook, ch. 3, 5'],
          pic: 'Load a block along, across and around the rings, and drive in a wedge. Compare strengths. Then carve a spoon and choose the direction of each cut so that the knife does not dive.' },
        { num: '9.2', kind: 'Principle', name: 'The cutting edge: angle, bevel and burr', deps: ['craft-9.1', 'tech-2.3'], refs: ['Hoadley', 'MIT 4.296 Furniture Making'],
          pic: 'Set the angle of a chisel and pare soft and hard wood. A thin edge cuts sweetly and chips early; a thick one lasts and crushes. Hone until a burr runs along the whole edge. Then plane a board with a pushed Western and a pulled Japanese plane, and cure tear-out by turning the board or closing the mouth.' },
        { num: '9.3', kind: 'Phenomenon', name: 'Wood moves: across the grain, with the seasons', deps: ['craft-9.1', 'craft-2.2'], refs: ['Hoadley', 'Wood Handbook, ch. 4, 13'],
          pic: 'Send a table top through a year of indoor humidity. It grows and shrinks across the grain but hardly along it. Screw it down and it splits; let it float in a frame and it lives. Use the Wood Handbook figures to size the gap for your town.' },
        { num: '9.4', kind: 'Method', name: 'Mortise and tenon, and the peg that locks it', deps: ['craft-9.1', 'solid-1.6'], refs: ['Hoadley', 'Wood Handbook, ch. 8'],
          pic: 'Size a tenon and rack the frame. Too thick and the walls of the mortise split; too thin and it snaps. Bore the peg holes slightly out of line to draw the joint tight, and find when that breaks the peg.' },
        { num: '9.5', kind: 'Method', name: 'Dovetails: a joint that pulls one way', deps: ['craft-9.4'], refs: ['Hoadley'],
          pic: 'Pull a drawer front and set the angle of the tails. A steep slope shears off its corners; a shallow one slips. Then turn the joint round and see why it was made on that side.' },
        { num: '9.6', kind: 'Concept', name: 'Joints without glue: sunmao and tsugite', deps: ['craft-9.4', 'craft-9.5'], refs: ['UNESCO, Chinese timber-framed structures; Japanese wooden architecture'],
          pic: 'Assemble and take apart Chinese and Japanese joints by finding the one order that works. Load each in pull, push, bend and twist. Choose a splice for a tie beam and another for a post foot that has rotted.' },
        { num: '9.7', kind: 'Principle', name: 'Glue, veneer and inlay: which faces hold?', deps: ['craft-9.3', 'craft-9.4'], refs: ['Wood Handbook, ch. 10, 11', 'Hoadley'],
          pic: 'Glue long grain to long grain, then end grain to end grain, and pull. Only one joint outlasts the wood. Cover one side of a board with veneer and it cups in dry air; balance it on the back. Finally choose hide glue or a modern resin for a violin that must be opened again.' },
        { num: '9.8', kind: 'Invention', name: 'Bent wood: steam, moulds and Thonet’s chair', deps: ['craft-9.1', 'solid-6.4'], refs: ['Wood Handbook, ch. 19', 'Hoadley'],
          pic: 'Steam a rod and bend it round a form. The outside tears first. Add a metal strap that moves the stretch into squeeze, and bend tighter. Then count the parts and joints saved in Thonet’s chair No. 14.' },
        { num: '9.9', kind: 'Method', name: 'Turning and staves: bowls, barrels, drums', deps: ['craft-9.3'], refs: ['Hoadley'],
          pic: 'Turn a bowl from green wood and predict its oval shape when dry. Then work out the bevel for a barrel of N staves. Swelling closes the joints; hoops hold them. Let the barrel dry out and watch it fail.' },
        { num: '9.10', kind: 'Method', name: 'Boats sewn, not nailed: mtepe, masula, waka', deps: ['craft-9.4', 'craft-3.2'], refs: ['Museum records of sewn boats'],
          pic: 'Lace two planks together over wadding and rock them in waves. A sewn seam gives and closes; a stiff one cracks. Compare the Swahili mtepe, the Indian masula and lashed Pacific canoes, and plan how to replace one plank.' },
        { num: '9.11', kind: 'Method', name: 'Lacquer: tree sap that hardens in damp air', deps: ['craft-9.3', 'kin-6.8'], refs: ['Wood Handbook, ch. 16', 'Museum records of urushi and qi ware'],
          pic: 'Coat a bowl and set warmth and humidity. Urushi sets in damp air, against all habit. Build thirty thin coats instead of one thick one, then carve the red layers. The raw sap can cause a rash, so the lesson keeps it on screen.' },
        { num: '9.12', kind: 'Paper', name: 'The World’s Oldest Wood Architecture', paper: { authors: 'Willy Tegel, Rengert Elburg, Dietrich Hakelberg, Harald Stäuble and Ulf Büntgen', year: 2012, title: 'Early Neolithic Water Wells Reveal the World’s Oldest Wood Architecture', venue: 'PLoS ONE 7 (12): e51374', doi: '10.1371/journal.pone.0051374' }, introduces: [],
          deps: ['craft-9.4', 'craft-9.3'], refs: [],
          pic: 'Match ring patterns to date the oak boards, then assemble a well corner with stone-tool joints from about 7,000 years ago. Load it from outside with wet soil. Judge what “oldest” can mean now that older worked wood is known.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Metal and glass by fire',
      summary: String.raw`Metal hardens as you hammer it and softens in the fire. Glass has no melting point, only a slow change from syrup to stone. Smiths and glassmakers live inside these windows of time and heat. Here you raise a bowl, cast a bell, fold steel, solder gold, draw beads, and cool a glass without breaking it.`,
      items: [
        { num: '10.1', kind: 'Phenomenon', name: 'Hammer, harden, anneal, repeat', deps: ['mat-4.5', 'mat-4.10'], refs: ['McCreight, “Metals”'],
          pic: 'Hammer a copper sheet until it stiffens, and stop before it cracks. Heat it and go on. Find the plan with the fewest fires for a deep bowl, and see what overheating does to the surface.' },
        { num: '10.2', kind: 'Method', name: 'Raising, sinking and planishing a vessel', deps: ['craft-10.1', 'dg-6.7'], refs: ['McCreight, “Shaping”'],
          pic: 'Strike rings of blows on a disc from inside or outside. Stretching thins the metal, shrinking thickens it. Keep the wall even, compare with cutting and seaming a cone, and read the marks on real copper pots.' },
        { num: '10.3', kind: 'Method', name: 'Forging at the right colour', deps: ['craft-10.1', 'mat-6.6', 'art-3.10'], refs: ['McCreight, “Shaping”'],
          pic: 'Take iron from the fire and judge its heat by colour. Draw, upset, bend and punch while the clock runs. Too cold it cracks, too hot it burns. Count the heats you need for one hook.' },
        { num: '10.4', kind: 'Method', name: 'Pattern-welded steel and the folded blade', deps: ['craft-10.3', 'mat-2.8'], refs: ['McCreight', 'Verhoeven et al. 1998'],
          pic: 'Stack two steels, weld, fold and twist, then grind and etch. Predict the pattern from the cut. Count layers as you fold and see why ten folds are plenty, because carbon spreads and evens out.' },
        { num: '10.5', kind: 'Method', name: 'Lost-wax casting', deps: ['tech-3.2', 'craft-1.5'], refs: ['McCreight, “Casting”'],
          pic: 'Place sprues and vents on a wax figure and pour. Trapped gas and early freezing leave holes. Fix the plan, then compare a hollow Benin head, a Chola bronze and a Dhokra figure by core, wax and wall.' },
        { num: '10.6', kind: 'Method', name: 'Section moulds: the bronzes of Shang China', deps: ['craft-10.5', 'craft-7.4'], refs: ['Museum records of Chinese ritual bronzes'],
          pic: 'Cut a clay mould into sections that lift off without catching. Find where the seams must run and hide them in the design. Decide for six vessels whether section mould or lost wax was used, and what would change your mind.' },
        { num: '10.7', kind: 'Principle', name: 'Solder, rivet or granule: joining by capillary', deps: ['craft-10.1', 'pchem-4.13', 'mat-6.4'], refs: ['McCreight, “Joining”'],
          pic: 'Bring two parts close, add solder and heat. It runs towards the heat and into the thin gap; a wide gap stays empty. Plan three joints on one brooch so that the last fire does not open the first.' },
        { num: '10.8', kind: 'Method', name: 'Gold on the surface: gilding and depletion', deps: ['craft-10.1', 'mat-10.1'], refs: ['McCreight, “Surfaces”', 'Lechtman 1984'],
          pic: 'Coat copper with leaf, or make a gold–copper alloy and remove copper from its skin. Compare gold used, wear and scratches. Test a tumbaga bead with one surface reading and learn how it misleads.' },
        { num: '10.9', kind: 'Phenomenon', name: 'Bell, gong and gamelan: tuning by hammer', deps: ['craft-10.5', 'waves-2.7', 'pde-7.4'], refs: ['McCreight', 'Museum records of gongs'],
          pic: 'Thin or thicken parts of a bronze gong and listen. Each blow moves several tones at once. Tune a pair slightly apart for the Balinese shimmer, then crack the bell and hear which tones go first.' },
        { num: '10.10', kind: 'Model', name: 'Glass has a working window, not a melting point', deps: ['mat-8.4', 'tech-3.5'], refs: ['Corning Museum of Glass, glass dictionary'],
          pic: 'Gather, blow and swing glass while it cools and stiffens. Read the time left on a viscosity curve. Change soda, lime or thickness and see how a “short” glass forces a different style of work.' },
        { num: '10.11', kind: 'Phenomenon', name: 'Annealing glass, and the drop that explodes', deps: ['craft-10.10', 'solid-4.6'], refs: ['Corning Museum of Glass, glass dictionary'],
          pic: 'Cool a glass fast and see stress colours between crossed polarisers. Plan the slowest hours of the oven. Then quench a Prince Rupert’s drop: hit its head, then nip its tail, and trace why only one matters.' },
        { num: '10.12', kind: 'Method', name: 'Glass beads: wound, drawn, moulded and strung', deps: ['craft-10.10', 'craft-10.11'], refs: ['Corning Museum of Glass, glass dictionary', 'Museum records of beads'],
          pic: 'Wind a bead on a rod, or stretch a hollow tube and chop it. Swirls run round the hole in one and along it in the other. Sort simulated beads modelled on Indo-Pacific, Venetian chevron and Krobo powder glass. Then load a trade route and see how one bead ends up in Zulu or Lakota work.' },
        { num: '10.13', kind: 'Paper', name: 'The Key Role of Impurities in Damascus Blades', paper: { authors: 'J. D. Verhoeven, A. H. Pendray and W. E. Dauksch', year: 1998, title: 'The key role of impurities in ancient Damascus steel blades', venue: 'JOM 50 (9): 58–64', doi: '10.1007/s11837-998-0419-y' }, introduces: [],
          deps: ['craft-10.4', 'mat-6.3'], refs: [],
          pic: 'Forge crucible steel through many heats with and without a trace of vanadium. Bands of carbides appear only with the trace. Test the idea that the art was lost because the ore changed, and list what else could explain it.' },
        { num: '10.14', kind: 'Paper', name: 'Andean Value Systems and Prehistoric Metallurgy', paper: { authors: 'Heather Lechtman', year: 1984, title: 'Andean Value Systems and the Development of Prehistoric Metallurgy', venue: 'Technology and Culture 25 (1): 1–36', doi: '10.2307/3104667' }, introduces: [],
          deps: ['craft-1.1', 'craft-10.8'], refs: [],
          pic: 'Compare two smiths with the same gold: one coats the outside, one hides it all through the metal. Rebuild Lechtman’s argument that Andean smiths wanted the surface to come from within. Mark what the metal shows and what is inferred.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Paper, hide and the fold',
      summary: String.raw`A sheet that cannot stretch can still become almost anything. This chapter makes paper, barkcloth and leather, then folds, cuts and binds them. Simple rules at one point of a crease pattern lead to hard problems for the whole sheet, and to maps, books, boxes and solar panels.`,
      items: [
        { num: '11.1', kind: 'Method', name: 'Forming a sheet: washi and paper grain', deps: ['tech-3.7', 'pchem-11.2'], refs: ['Hunter, Papermaking', 'UNESCO, Washi'],
          pic: 'Beat fibres and dip a mould. One dip and drain, or many quick waves as in Japan. Tear, fold and wet each sheet both ways to find its grain. Choose the sheet you would use for a lamp, a letter and a repair.' },
        { num: '11.2', kind: 'Method', name: 'Barkcloth: a tree beaten into fabric', deps: ['craft-11.1', 'craft-5.7'], refs: ['UNESCO, barkcloth making in Uganda', 'Museum records of tapa and amate'],
          pic: 'Beat a strip of inner bark with coarse, then fine mallets. It grows wide and thin; stop too late and it tears. Join pieces by felting, pasting or sewing. Compare Baganda cloth from the mutuba fig, Tongan ngatu and Mexican amate, and strip the living tree so that it can heal.' },
        { num: '11.3', kind: 'Method', name: 'Leather, rawhide and parchment', deps: ['craft-1.2', 'craft-2.2'], refs: ['Museum conservation notes on skin and leather'],
          pic: 'Start from one hide and choose: dry under tension, oil and smoke, or tan. Wet each result and heat it. One turns stiff again, one stays soft, one lies flat for writing. Match shoes, drum, tent and book to the hide.' },
        { num: '11.4', kind: 'Theorem', name: 'Maekawa: mountains and valleys differ by two', deps: ['comb-1.4'], refs: ['Demaine & O’Rourke, part II'],
          pic: 'Fold a sheet flat at one point, any way you like, and count the creases of each kind. The difference is always two. Try to break it, then walk round the folded corner and see why it cannot fail.' },
        { num: '11.5', kind: 'Theorem', name: 'Kawasaki: alternate angles make a straight line', deps: ['craft-11.4'], refs: ['Demaine & O’Rourke, part II'],
          pic: 'Drag creases round a point and try to fold flat. It closes only when every second angle adds to 180°. Begin with three creases and find the one fourth crease that lets the point close. Then join two good points and see that the whole can still fail.' },
        { num: '11.6', kind: 'Theorem', name: 'One fold solves a cubic (Beloch’s fold)', deps: ['craft-11.4', 'alg-21.44c', 'geom-5.8'], refs: ['Demaine & O’Rourke, part II'], pic: 'Type a cubic equation and place two points and two lines to match it. Fold each point onto its line with one crease and read a root from the slope of the crease; count how many such creases exist and compare with the number of real roots. Cutting an angle in three is one case.' },
        { num: '11.7', kind: 'Method', name: 'Origami bases: from Senbazuru to circle packing', deps: ['craft-11.5'], refs: ['Demaine & O’Rourke, part II', 'Lang 1996'],
          pic: 'Pull points out of a square. A tip uses a quarter circle, an edge a half, the middle a full one. Place circles to plan a beetle with six legs, and compare with the traditional crane base printed in Japan in 1797.' },
        { num: '11.8', kind: 'Invention', name: 'The Miura fold: open a map in one pull', deps: ['craft-11.5', 'solid-2.10'], refs: ['Demaine & O’Rourke, part II'],
          pic: 'Fold a map in the usual way and by slanted zigzags, then pull two corners. One jams, one opens at once. Change the slant and the plate size, stretch it one way and see it grow the other way too.' },
        { num: '11.9', kind: 'Principle', name: 'Why paper crumples into points and ridges', deps: ['dg-8.3', 'dg-7.1', 'solid-7.11'], refs: ['Cerda & Mahadevan, on crumpled sheets'],
          pic: 'Push a sheet into a cup. It cannot stretch, so it makes one sharp point and cones. Crush it further and count ridges as the ball shrinks. Compare with foil, cloth and a wet leather piece that can stretch.' },
        { num: '11.10', kind: 'Method', name: 'Fold and cut: papel picado, jianzhi, wycinanki', deps: ['craft-11.4', 'art-9.4', 'art-9.6'], refs: ['Demaine & O’Rourke, ch. 17'],
          pic: 'Fold paper, cut once or many times and guess the opened picture. Each fold is a mirror. Work back from Mexican, Chinese and Polish cut papers to the folds, and find which borders no fold can make.' },
        { num: '11.11', kind: 'Method', name: 'Binding a book: folds, gatherings and sewing', deps: ['craft-11.1', 'craft-5.8', 'craft-11.3'], refs: ['Hunter, Papermaking', 'Museum bookbinding records'],
          pic: 'Pierce and sew three gatherings by linked Coptic stitches, over cords, or through the side as in Chinese stab binding. Open each book flat, then use it hard for years. Find where the first thread breaks, and which binding can lose one page without losing its partner.' },
        { num: '11.12', kind: 'Paper', name: 'Folding and Cutting Paper', paper: { authors: 'Erik D. Demaine, Martin L. Demaine and Anna Lubiw', year: 2000, title: 'Folding and Cutting Paper', venue: 'Discrete and Computational Geometry (JCDCG 1998), Lecture Notes in Computer Science 1763: 104–118', doi: '10.1007/978-3-540-46515-7_9' }, introduces: [],
          deps: ['craft-11.5', 'craft-11.10'], refs: [],
          pic: 'Draw straight-sided shapes and fold until all their edges lie on one line; then make a single cut. Begin with a triangle and a star. Follow the method, and find a shape whose creases become absurdly many.' },
        { num: '11.13', kind: 'Paper', name: 'A Computational Algorithm for Origami Design', paper: { authors: 'Robert J. Lang', year: 1996, title: 'A computational algorithm for origami design', venue: 'Proceedings of the 12th Annual Symposium on Computational Geometry (SCG ’96): 98–105', doi: '10.1145/237218.237249' }, introduces: ['craft-11.7'],
          deps: ['craft-11.5', 'opt-1.8'], refs: [],
          pic: 'Draw a stick figure and give each limb a length. Let the program place circles and rivers on the square, and see the scale it reaches. Move one circle to beat it, or change the sheet to a hexagon.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Repair, makers and living craft',
      summary: String.raw`Things break, and makers must eat. The last chapter looks at mending, at how skill passes from one person to the next, and at guilds, machines, markets and fakes. It asks who may use a pattern, what a fair price would be, and what it means to keep a craft alive rather than only to record it.`,
      items: [
        { num: '12.1', kind: 'Method', name: 'Diagnose first: where and why did it fail?', deps: ['craft-1.1', 'mat-5.1', 'solid-4.7'], refs: ['Adamson'],
          pic: 'Examine a chair, a sock, a kettle and a cup. Follow the crack or the wear to the first fault. Repair only the visible break and run the next year of use; the damage returns unless the cause goes.' },
        { num: '12.2', kind: 'Method', name: 'Darning, patching, sashiko: mending cloth', deps: ['craft-12.1', 'craft-4.1', 'craft-5.8'], refs: ['Dillmont, “Mending”'],
          pic: 'Weave a new patch into a hole and choose thread, spacing and how far into the sound cloth to go. A patch that is too strong tears its neighbours. Compare a hidden repair, sashiko and layered boro.' },
        { num: '12.3', kind: 'Method', name: 'Kintsugi, rivets and hidden joins', deps: ['craft-12.1', 'craft-9.11', 'craft-8.1'], refs: ['Museum records of repaired ceramics'],
          pic: 'Mend one bowl with lacquer and gold, with metal staples and with invisible filler. Pour in hot tea and load the joins. Read how each repair was valued in its own time, and question the self-help version of kintsugi.' },
        { num: '12.4', kind: 'Principle', name: 'Reversible repair: the conservator’s rule', deps: ['craft-12.3', 'phil-9.4'], refs: ['Institute of Conservation, professional standards'],
          pic: 'Choose glue, fill and cleaning for a museum pot, a family clock and a temple still in use. Undo each choice twenty years later. The best answer differs, because some owners want an object used, renewed or left to decay.' },
        { num: '12.5', kind: 'Model', name: 'Mend or replace? Cost, energy and habit', deps: ['craft-12.1', 'energy-1.7', 'epi-9.1'], refs: ['Open Repair Alliance data'],
          pic: 'Use open records from community repair events to see which products get fixed and what stops the rest. Set wage, spare-part price and footprint, find the break-even point, and move it by changing the design, not the owner.' },
        { num: '12.6', kind: 'Concept', name: 'Apprenticeship: learning at the edge of the work', deps: ['psych-8.14', 'craft-1.3'], refs: ['Lave & Wenger, Situated Learning'],
          pic: 'Give a beginner tasks in different orders: finishing first and cutting last, as Lave saw among Vai and Gola tailors in Liberia, or the other way round. Count spoiled cloth and speed of learning. Then find what a written manual or a video leaves out.' },
        { num: '12.7', kind: 'Hypothesis', name: 'Guilds: guardians of skill or cartels? (contested)', deps: ['micro-10.16', 'craft-12.6'], refs: ['Epstein 1998, J. Economic History 58 (3)', 'Ogilvie, The European Guilds'],
          pic: 'Set entry fees, length of apprenticeship and quality checks in an invented town. Watch training, prices and who is shut out. Then code real rules that historians quote for both sides, and see which claim each rule supports.' },
        { num: '12.8', kind: 'Event', name: 'Arts and Crafts, Mingei, Swadeshi: three revolts', deps: ['tech-8.5', 'craft-1.3'], refs: ['Adamson', 'Morris, “The Revival of Handicraft”'],
          pic: 'Compare short texts by William Morris, Yanagi Sōetsu and M. K. Gandhi on machines, beauty and work. Tag what each one wants and for whom. Then price a hand-made chair and a yard of khadi, and test the promise.' },
        { num: '12.9', kind: 'Model', name: 'What is an hour of handwork worth?', deps: ['craft-4.11', 'micro-7.1', 'micro-2.5'], refs: ['Fourth All India Handloom Census 2019–20'],
          pic: 'Follow one shawl from yarn to shop and split the price among spinner, weaver, dealer and seller. Change fees and speed. Use the Indian handloom census, where 72 in 100 workers are women, to judge a “living income” label.' },
        { num: '12.10', kind: 'Method', name: 'Real, copied or machine-made? Marks and tests', deps: ['craft-4.12', 'craft-6.6', 'psych-2.14'], refs: ['Harris Tweed Authority', 'WIPO, traditional cultural expressions'],
          pic: 'Inspect cloths sold as Harris Tweed, Banaras silk and kente. Look for floats, repeats and labels, and set your threshold: too strict harms honest sellers, too loose lets fakes pass. See what a protected name can and cannot stop.' },
        { num: '12.11', kind: 'Principle', name: 'Who may use a pattern?', deps: ['craft-12.10', 'craft-6.7', 'soc-8.4'], refs: ['WIPO, traditional cultural expressions', 'Local Contexts, TK Labels'],
          pic: 'Judge three public disputes, over Mixe blouses from Oaxaca, the Navajo name and Māori designs. Give law, consent, credit and payment each their own verdict, then read what the community itself said. Write a request to use a motif, with “no” as a real answer.' },
        { num: '12.12', kind: 'Concept', name: 'Keeping a craft alive', deps: ['craft-12.6', 'craft-12.9', 'demo-2.5'], refs: ['UNESCO, 2003 Convention lists'],
          pic: 'Run a village craft for forty years with masters ageing, pupils joining and prices moving. Spend a small budget on films, wages, school or materials. Then read three real safeguarding files and see what each paid for, and who decided.' },
      ],
    },
  ],
};
