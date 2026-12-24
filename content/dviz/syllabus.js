// Syllabus — Data Visualization (curated course; see collection.js for references)
//
// Sources consulted (research pass, Dec 2026):
//   Textbooks (contents read)
//   - Wilke, Fundamentals of Data Visualization — full open edition, 29 chapters with sections: https://clauswilke.com/dataviz/
//     (section numbers in `refs` were checked against this page)
//   - Healy, Data Visualization: A Practical Introduction — open draft of the 2nd edition: https://socviz.co/
//   - Munzner, Visualization Analysis and Design (2014) — list of the 15 chapters: https://www.cs.ubc.ca/~tmm/vadbook/
//   - Friendly & Wainer (2021) and Tufte, The Visual Display of Quantitative Information — cited at book level only; contents not retrieved.
//   Courses
//   - Washington CSE 442 (Heer, Winter 2026), schedule and readings: https://courses.cs.washington.edu/courses/cse442/26wi/
//   - Stanford CS 448B (Agrawala, Fall 2024), schedule and readings: https://magrawala.github.io/cs448b-fa24
//   - CMU Data Visualization (Fall 2025), labs from D3 to accessibility: https://dig.cmu.edu/datavis-fall-2025/
//   Handbooks and lists
//   - Wikipedia, “Data and information visualization” and “Misleading graph”.
//   - Chartability heuristics for accessible data experiences: https://chartability.github.io/POUR-CAF/
//   - Friendly, “The Golden Age of Statistical Graphics” (Statistical Science 2008): https://doi.org/10.1214/08-STS268
//     (record checked at Crossref, text not read; the Milestones site, datavis.ca/milestones, answered 503 on the day of the check).
//   Second pass (review, Dec 2026): inventory compared with four lists the first pass had not used
//   - Heiss, Data Visualization with R (Georgia State, Fall 2024), 15 sessions: https://datavizf24.classes.andrewheiss.com/schedule.html
//   - UBC CPSC 547 (Munzner, 2020): https://www.cs.ubc.ca/~tmm/courses/547-20/ ; MIT 6.859 (2021): https://vis.csail.mit.edu/classes/6.859/
//   - Chang, R Graphics Cookbook, 2nd ed. (contents): https://r-graphics.org/ ; From Data to Viz, caveats: https://www.data-to-viz.com/caveats.html
//     Added after it: 1.6, 2.12, 3.13, 4.11, 10.12 (text, annotation, automatic design, exploring against confirming, graphs before Playfair);
//     radar charts went into 3.5, pies into 4.2, correlograms into 6.6, uneven time steps into 7.1.
//   Works cited by name and year in `refs` (record checked at Crossref unless a link is given)
//   - Armstrong et al. 1999, 10.1002/(sici)1097-0258(19990315)18:5<497::aid-sim45>3.0.co;2-# ; Buja et al. 2009, 10.1098/rsta.2009.0120
//   - Carroll et al. 2020, 10.5334/dsj-2020-043 ; Correll et al. 2020, 10.1145/3313831.3376222 ; Davis et al. 2024, 10.1109/tvcg.2022.3226463
//   - Drevon et al. 2017, 10.1177/0145445516673998 ; Hearst et al. 2020, 10.1109/tvcg.2019.2904683 ; Howarth 1996, 10.1017/s000708740003449x
//   - Kay et al. 2016, 10.1145/2858036.2858558 ; Newman & Scholl 2012, 10.3758/s13423-012-0247-5 ; Rensink & Baldridge 2010, 10.1111/j.1467-8659.2009.01694.x
//   - Robison et al. 2002, 10.1007/s11948-002-0033-2 ; Skau & Kosara 2016, 10.1111/cgf.12888 ; Spiegelhalter 2005, 10.1002/sim.1970
//   - Tukey 1980, 10.1080/00031305.1980.10482706 ; Tversky et al. 1991, 10.1016/0010-0285(91)90005-9
//   - Heer et al. 2010, A Tour through the Visualization Zoo (Communications of the ACM 53 (6): 59–67; on the reading lists of MIT 6.859 and Utah CS 5630)
//   - Clagett 1968, Nicole Oresme and the Medieval Geometry of Qualities and Motions (University of Wisconsin Press; seen through its reviews at Crossref)
//   - Hermann et al. 2011, The Sonification Handbook (open access): https://sonification.de/handbook/
//   - BANA 2010, Guidelines and Standards for Tactile Graphics: https://www.brailleauthority.org/tg
//   - Silge & Robinson, Text Mining with R (open edition): https://www.tidytextmining.com/
//   - LiveScience 2014, on the Florida chart and its designer’s own explanation: https://www.livescience.com/45083-misleading-gun-death-chart.html
//   Facts checked at their source
//   - Forecast cone: https://www.nhc.noaa.gov/aboutcone.shtml (circles hold two thirds of the track errors of a five-year sample)
//   - Boundary policy and points of view: https://www.naturalearthdata.com/about/disputed-boundaries-policy/
//   - Kyoto cherry blossom series (CC BY): https://ourworldindata.org/grapher/date-of-the-peak-cherry-tree-blossom-in-kyoto
//   - Gapminder (CC BY): https://www.gapminder.org/free-material/ ; Palmer penguins (CC0): https://cran.r-project.org/package=palmerpenguins
//   - García Cubas’s atlas of 1885: https://blogs.loc.gov/maps/2024/03/antonio-garcia-cubas-and-his-remarkable-atlas-of-mexico/
//   - Du Bois’s charts of 1900: Library of Congress, https://www.loc.gov/pictures/collection/anedub/background.html ;
//     plates with transcribed data: github.com/ajstarks/dubois-data-portraits (licence of the tables still to be checked)
//
// Landmark papers: each DOI was resolved at api.crossref.org/works/<doi> (Dec 2026). Without a DOI: Playfair 1786 against the BnF
// catalogue (cb31122758t), Nightingale 1858 against the Wellcome Collection record (jxwtskzc).
//
// Owned by other collections and only cited here: Anscombe’s quartet, kernel density estimation, local regression, bootstrap and
//   confidence intervals (stat); Weber’s and Stevens’ laws, visual search, Gestalt grouping, change blindness (psych); CIELAB, colour
//   difference and dichromacy (art); map projections, line simplification, contours, the areal unit problem, cartograms, Voronoi,
//   kriging, Snow’s map (geog, epi); Simpson’s paradox (causal); network measures (soc); population pyramid and Lexis diagram (demo, epi);
//   PCA by SVD (nla); forest plots (epi); funnel plots for publication bias (psych); the Sankey diagram (energy).
//   Planned in sister collections and therefore dropped here: the khipu (anthro, craft), Marshallese stick charts (ocean). Link both to dviz-1.1
//   with `see` when those collections are in place.
// Left out on purpose: programming in one library (it ages; the grammar of graphics carries the idea); dashboards as products and
//   general interface design (interaction and usability belong to a different collection); typography and print production;
//   survey design; newsroom practice; horizon graphs, sparklines, waterfall charts, edge bundling, fisheye views and biplots (famous, but each a
//   variation on an idea already here); volume rendering and most of scientific visualization (one short group in chapter 8);
//   maps that communities hold back from the public (named as a limit in 8.9, never reproduced).
export default {
  collection: 'dviz',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'What a chart is, and where charts came from',
      summary: String.raw`A chart turns values into marks by a rule that the reader can run backwards. This chapter builds that rule by hand, asks when a table does the job better, and shows what summary numbers hide. It then follows people who invented ways to draw data, from Oresme’s shapes for changing speed to Playfair, Nightingale, Minard, Du Bois and the Isotype team, and lets you rebuild their work from the numbers.`,
      items: [
        { num: '1.1', kind: 'Definition', name: 'A chart is a rule that can be read backwards', deps: [], refs: ['Wilke ch. 2', 'Munzner ch. 1'],
          pic: 'Drag five marks to encode five secret numbers, then swap places: a simulated reader with a noisy eye recovers the numbers from your marks. Find a rule that loses nothing, and one (two values, one mark) that can never be undone.' },
        { num: '1.2', kind: 'Method', name: 'Chart or table?', deps: ['dviz-1.1'], refs: ['Healy ch. 1', 'Wilke §22.3'],
          pic: 'Answer six timed questions about life expectancy in ten countries (Gapminder data), once from a table and once from a chart: exact look-up favours the table, spotting the odd one out favours the chart, and your own times show where the balance tips.' },
        { num: '1.3', kind: 'Concept', name: 'The task decides the chart', deps: ['dviz-1.2'], refs: ['Munzner ch. 3'],
          pic: 'One small dataset, five questions (which is largest? what share? is it rising? are two things linked? what is unusual?). Assign a chart to each question, then see which questions your chart cannot answer at all.' },
        { num: '1.4', kind: 'Paper', name: 'Same Stats, Different Graphs',
          paper: { authors: 'Justin Matejka and George Fitzmaurice', year: 2017, title: 'Same Stats, Different Graphs: Generating Datasets with Varied Appearance and Identical Statistics through Simulated Annealing',
                   venue: 'Proceedings of the 2017 CHI Conference on Human Factors in Computing Systems: 1290–1294', doi: '10.1145/3025453.3025912' },
          introduces: [], deps: ['stat-12.14'], refs: ['Healy ch. 1'],
          pic: 'Nudge a cloud of points towards a star, a ring or your own drawing while an annealing loop keeps means, spreads and correlation fixed to two decimals. The numbers never blink; only the picture knows.' },
        { num: '1.5', kind: 'Method', name: 'One row per observation: reshaping data to draw it', deps: ['dviz-1.1'], refs: ['Healy ch. 3', 'Wilke ch. 2'],
          pic: 'A table of tuberculosis counts has years as column names. Try to put “year” on an axis and fail; then fold the columns into rows, step by step, and watch each new variable become available to the chart.' },
        { num: '1.6', kind: 'Invention', name: 'Oresme draws change as a shape (about 1350)', deps: ['dviz-1.1', 'mech-1.1'], refs: ['Clagett 1968', 'Friendly & Wainer'],
          pic: 'Raise a row of upright lines, one for the speed at each moment, until their tops form a rectangle, a triangle or a staircase. Match a steady speed-up to the steady speed that covers the same ground, as Nicole Oresme did by comparing areas. Then ask what is missing: his shapes had no measured data and no scale.' },
        { num: '1.7', kind: 'Paper', name: 'The Commercial and Political Atlas',
          paper: { authors: 'William Playfair', year: 1786, title: 'The Commercial and Political Atlas; representing … the exports, imports, and general trade of England, the national debt, and other public accounts',
                   venue: 'London: J. Debrett and others', url: 'https://catalogue.bnf.fr/ark:/12148/cb31122758t' },
          introduces: ['dviz-4.1'], deps: [], refs: ['Friendly & Wainer'],
          pic: 'Redraw a Playfair trade chart from its values, line by line, and shade the balance between exports and imports. Then his other case: one year of Scottish trade and no series at all. What can you still draw?' },
        { num: '1.8', kind: 'Paper', name: 'Notes on Matters Affecting the Health of the British Army',
          paper: { authors: 'Florence Nightingale', year: 1858, title: 'Notes on Matters Affecting the Health, Efficiency, and Hospital Administration of the British Army',
                   venue: 'London: printed by Harrison', url: 'https://wellcomecollection.org/works/jxwtskzc' },
          introduces: [], deps: ['epi-1.6'], refs: ['Friendly & Wainer'],
          pic: 'Load monthly army deaths by cause and draw them as wedges twice: with the value as radius and with the value as area. See how much the first exaggerates, then draw the same months as plain bars and decide which one would move a minister.' },
        { num: '1.9', kind: 'Invention', name: 'Minard’s map of a vanishing army (1869)', deps: ['dviz-1.1', 'geog-7.1'], refs: ['Friendly & Wainer'],
          pic: 'Rebuild Minard’s chart of the 1812 campaign one variable at a time: position, width at one millimetre per ten thousand men, direction, and the Réaumur temperatures below. Remove any layer and note the question that dies with it, then list what he left out, starting with the Russian side.' },
        { num: '1.10', kind: 'Event', name: 'Du Bois’s data portraits, Paris 1900', deps: ['dviz-1.1'], refs: ['Friendly & Wainer'],
          pic: 'Work with W. E. B. Du Bois’s hand-drawn plates on Black life in Georgia, held by the Library of Congress. Rebuild the folded bar that bends to fit a very long value, swap it for a standard bar, and weigh precision against the argument the team was making.' },
        { num: '1.11', kind: 'Method', name: 'Isotype: count pictures, never stretch them', deps: ['dviz-1.1'], refs: ['Friendly & Wainer'],
          pic: 'Show a quantity that triples: stretch one figure, then repeat three. Measure how readers’ estimates shift. Then follow the Vienna rules of Otto and Marie Neurath and Gerd Arntz, and redesign a sign when it travels, as Marie Neurath’s team did for western Nigeria in the 1950s.' },
        { num: '1.12', kind: 'Hypothesis', name: 'A golden age and a dark age of graphics? (contested)', deps: ['dviz-1.7', 'dviz-1.9'], refs: ['Friendly & Wainer'],
          pic: 'Count dated milestones per decade and look for the boom of the later 1800s and the slump after 1900 that Michael Friendly describes. Then add works missing from the list, such as Antonio García Cubas’s Mexican atlas of 1885, and change the inclusion rule: how much of the curve is history, and how much is the list?' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Encodings and the eye',
      summary: String.raw`Every chart is made of marks whose position, length, angle, area or colour carries a value. Some of these are easy to judge and some are not, and experiments can measure the gap. You become the subject: you judge, the page scores you, and your errors are set beside published ones. The last lessons ask how far such rankings hold for other people, and let a program use them to pick a chart.`,
      items: [
        { num: '2.1', kind: 'Concept', name: 'Marks and channels', deps: ['dviz-1.1'], refs: ['Munzner ch. 5', 'Wilke §2.1'],
          pic: 'Take a finished chart apart: click any mark to list its channels (position, length, angle, area, colour, shape) and which of them carry data. Reassign one variable to another channel and see the chart become easier, harder or false.' },
        { num: '2.2', kind: 'Principle', name: 'Data types and the channels they allow', deps: ['dviz-2.1'], refs: ['Wilke §2.1', 'Munzner ch. 2'],
          pic: 'Sort variables (blood group, shirt size, temperature, income) into named, ordered and measured, then plug each into every channel. A checker flags charts that state an order the data do not have, or hide one that they do.' },
        { num: '2.3', kind: 'Method', name: 'The grammar of graphics: charts from parts', deps: ['dviz-2.1', 'dviz-1.5'], refs: ['Healy ch. 3', 'Wilke ch. 2'],
          pic: 'Snap together data, mapping, mark, scale, statistic and coordinates. Turn a bar chart into a pie by changing only the coordinates, and find a combination that has no name. The idea comes from Leland Wilkinson’s book of 1999; Hadley Wickham’s layers of 2010 made it everyday practice.' },
        { num: '2.4', kind: 'Method', name: 'Measure your own eye: proportion judgements', deps: ['dviz-2.1', 'psych-3.1'], refs: ['Munzner ch. 5'],
          pic: 'Judge what per cent the smaller mark is of the larger, thirty times, over position, length, angle, area and shade. The page plots your log errors with intervals, so you can see whether your own ranking is clear or within noise.' },
        { num: '2.5', kind: 'Paper', name: 'Graphical Perception',
          paper: { authors: 'William S. Cleveland and Robert McGill', year: 1984, title: 'Graphical Perception: Theory, Experimentation, and Application to the Development of Graphical Methods',
                   venue: 'Journal of the American Statistical Association 79 (387): 531–554', doi: '10.1080/01621459.1984.10478080' },
          introduces: ['dviz-2.4', 'dviz-2.6'], deps: ['psych-3.2', 'psych-1.9'], refs: ['Munzner ch. 5'],
          pic: 'Rebuild the five bar arrangements of the position–length experiment, in which the two marked parts share a baseline, stand apart or float inside stacks. Predict the order of the errors, run the trials, and lay your means over the published ones. Then check the paper’s longer ranking of tasks: which steps had it tested, and which did it argue from theory?' },
        { num: '2.6', kind: 'Phenomenon', name: 'The gap between two curves is misread', deps: ['dviz-2.4'], refs: ['Wilke §13.1'],
          pic: 'Two steep curves run side by side, as in Playfair’s trade charts. Mark where the vertical gap is largest, then reveal the plotted difference. The eye measures the shortest distance between curves, not the vertical one.' },
        { num: '2.7', kind: 'Hypothesis', name: 'Do we read pies by angle, arc or area? (contested)', deps: ['dviz-2.4'], refs: ['Wilke §10.1', 'Skau & Kosara 2016'],
          pic: 'Judge shares on pies whose radius, hole and centre are altered so that angle, arc and area disagree. Your answers are scored under each theory, beside the 2016 results of Skau and Kosara, which speak against angle alone.' },
        { num: '2.8', kind: 'Phenomenon', name: 'Correlation is seen by a Weber-like law', deps: ['psych-1.9', 'psych-1.7'], refs: ['Wilke §12.1', 'Rensink & Baldridge 2010'],
          pic: 'A staircase asks which of two scatterplots is more correlated. Your just-noticeable difference shrinks as the correlation nears one, tracing the straight line that Ronald Rensink and Gideon Baldridge reported in 2010.' },
        { num: '2.9', kind: 'Phenomenon', name: 'Pop-out: one feature, not two', deps: ['psych-8.9', 'dviz-2.1'], refs: ['Munzner ch. 5'],
          pic: 'Find the one marked city among 10, 50 or 200. With colour alone your time stays flat; with colour and shape combined it climbs. Then use this to highlight exactly one series in a crowded chart.' },
        { num: '2.10', kind: 'Principle', name: 'Closeness groups marks and picks the comparison', deps: ['psych-6.2', 'psych-6.3'], refs: ['Wilke §6.2', 'Munzner ch. 7'],
          pic: 'Pay by gender and region is drawn as clustered bars. Swap the grouping, change the gaps, connect with lines, and write the first sentence you would say each time: the data stay, the sentence changes.' },
        { num: '2.11', kind: 'Hypothesis', name: 'One ranking of encodings for everyone? (contested)', deps: ['dviz-2.5', 'stat-10.15'], refs: ['Munzner ch. 5', 'Davis et al. 2024'],
          pic: 'Simulate a crowd with a clear average ranking and slide up the differences between people. Count how many individuals actually follow the average order, the question raised by Russell Davis and colleagues in their study of individual differences.' },
        { num: '2.12', kind: 'Paper', name: 'Automating the Design of Graphical Presentations',
          paper: { authors: 'Jock Mackinlay', year: 1986, title: 'Automating the Design of Graphical Presentations of Relational Information',
                   venue: 'ACM Transactions on Graphics 5 (2): 110–141', doi: '10.1145/22949.22950' },
          introduces: [], deps: ['dviz-2.2', 'dviz-2.5'], refs: ['Munzner ch. 5'],
          pic: 'Let a small program choose the chart. List your variables in order of importance: it first throws out every design that states something false or leaves a fact out, then ranks the rest by how exactly they can be read. Reorder the list and the winner changes. Find a question for which you would overrule the machine.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Scales, axes, colour and layout',
      summary: String.raw`A scale is the bridge between a number and a place or a shade. Its choices are easy to miss: where it starts, whether it multiplies or adds, how tall the plot is, where one colour gives way to the next. Here each choice is a handle. You learn which ones change the truth of a chart, which change only its emphasis, and how order, repetition and labels carry meaning too.`,
      items: [
        { num: '3.1', kind: 'Concept', name: 'Linear, logarithmic and signed-log axes', deps: ['dviz-2.1', 'music-1.5'], refs: ['Wilke §3.2'],
          pic: 'Morph the axis under country populations from linear to logarithmic: ratios become equal steps, and zero has nowhere to go. Then plot profits and losses, and tune the linear zone of a signed-log axis until it stops inventing a gap.' },
        { num: '3.2', kind: 'Algorithm', name: 'Choosing round tick marks', deps: ['dviz-3.1'], refs: ['Wilke §22.2'],
          pic: 'Score candidate ticks for simplicity, coverage and density, in the spirit of Talbot, Lin and Hanrahan. Weight the three goals yourself, then feed in awkward ranges and dates that make the algorithm label an axis badly.' },
        { num: '3.3', kind: 'Principle', name: 'Proportional ink: bars start at zero', deps: ['dviz-2.1'], refs: ['Wilke ch. 17'],
          pic: 'Raise the baseline of a bar chart and compare the ratio of values with the ratio of ink. Then swap bars for dots, where position carries the value, and decide when a baseline other than zero is fair, and what a bar on a log axis even means.' },
        { num: '3.4', kind: 'Method', name: 'Aspect ratio and banking to 45 degrees', deps: ['dviz-2.1'], refs: ['Wilke §3.1'],
          pic: 'Stretch and squash the monthly sunspot record. At one height you see the eleven-year cycle; when the slopes are banked near 45 degrees you see that it climbs faster than it falls. William Cleveland and colleagues advised this angle in 1988; tests by Talbot, Gerth and Hanrahan in 2012 cast doubt on it, so judge a few slopes yourself.' },
        { num: '3.5', kind: 'Concept', name: 'Polar axes: when a circle earns its place', deps: ['dviz-3.1'], refs: ['Wilke §3.3'],
          pic: 'Bend daily wind directions and monthly rainfall round a circle and back. December touches January and north meets north, but equal values now look unequal. Then draw five school marks as a radar chart and reorder its spokes: the area changes while the marks do not. Decide for four datasets whether the closed loop is worth it.' },
        { num: '3.6', kind: 'Method', name: 'Even steps of colour for even steps of data', deps: ['art-5.5', 'art-5.6'], refs: ['Wilke §4.2', 'Munzner ch. 10'],
          pic: 'Draw a path through CIELAB and turn it into a colour scale. A meter shows the difference between neighbouring steps; flatten its bumps, then print in grey to see if order survives.' },
        { num: '3.7', kind: 'Method', name: 'Sequential, diverging and qualitative palettes', deps: ['dviz-3.6', 'dviz-2.2'], refs: ['Wilke ch. 4'],
          pic: 'Match six datasets to three kinds of palette and see what each mismatch claims. Then move the midpoint of a diverging scale on a temperature map and watch “above normal” turn into “below normal”.' },
        { num: '3.8', kind: 'Paper', name: 'ColorBrewer.org',
          paper: { authors: 'Mark Harrower and Cynthia A. Brewer', year: 2003, title: 'ColorBrewer.org: An Online Tool for Selecting Colour Schemes for Maps',
                   venue: 'The Cartographic Journal 40 (1): 27–37', doi: '10.1179/000870403235002042' },
          introduces: [], deps: ['dviz-3.7'], refs: ['Wilke ch. 4'],
          pic: 'Add classes to a small map one at a time, from three to eleven, and pick out a named shade each time. Find the number of classes at which your own look-ups start to fail for each kind of scheme.' },
        { num: '3.9', kind: 'Phenomenon', name: 'The rainbow scale draws edges that are not there', deps: ['dviz-3.6'], refs: ['Wilke §19.2'],
          pic: 'A perfectly smooth ramp is painted in rainbow colours, and you mark the borders you see. Switch to an even scale and they vanish. Then the reverse: find a real small bump that the rainbow hides, and repaint an open elevation grid with a scale that is safe for colour-blind readers.' },
        { num: '3.10', kind: 'Principle', name: 'Order is a channel too', deps: ['dviz-2.1'], refs: ['Wilke §6.1', 'Munzner ch. 7'],
          pic: 'A bar chart of thirty countries is in alphabetical order. Answer three questions, then sort by value, by region or by hand and answer again. Find a question for which the alphabet was best, and say what happens in another script.' },
        { num: '3.11', kind: 'Method', name: 'Small multiples and shared scales', deps: ['dviz-2.10'], refs: ['Wilke §21.1', 'Munzner ch. 12'],
          pic: 'Split a tangle of twenty lines into twenty small panels. Toggle shared and free axes: with free axes every country seems to boom alike. Order the panels so that a pattern crosses them.' },
        { num: '3.12', kind: 'Method', name: 'Label the thing itself, not a legend', deps: ['dviz-2.9'], refs: ['Wilke ch. 20'],
          pic: 'Match six lines to a legend against the clock, then drag the labels onto the lines and repeat. Let lines cross near their ends and solve the crowding by moving, shortening or dropping labels.' },
        { num: '3.13', kind: 'Method', name: 'Annotation: put the reason on the chart', deps: ['dviz-3.12'], refs: ['Healy ch. 5', 'Wilke ch. 23'],
          pic: 'A line jumps twice. Place three notes at most, choosing among words, an arrow, a shaded period and a reference line, until a first-time reader can say what happened and when. Then move one note beside an unrelated dip and see it suggest a cause that the data never showed.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Amounts, parts and tables',
      summary: String.raw`Most published charts compare amounts or split a whole. The choices look simple, yet each layout makes one comparison easy at the price of another. You rebuild small tables as bars, dots, stacks, mosaics, triangles and sets, and learn to say which comparison you are buying. A plain table, well laid out, is one of the winners. The last lesson turns a text into counts, and asks what the counting lost.`,
      items: [
        { num: '4.1', kind: 'Method', name: 'Bars and dots for amounts', deps: ['dviz-3.3'], refs: ['Wilke §6.1', 'Wilke §6.3'],
          pic: 'Plot protein in ten staple foods as bars and as dots, then narrow the range from “all” to “beans only”. Bars need their zero; dots can zoom. Decide at which point you would switch.' },
        { num: '4.2', kind: 'Method', name: 'Grouped, stacked or side by side', deps: ['dviz-2.10', 'dviz-2.4'], refs: ['Wilke §6.2', 'Wilke §10.2'],
          pic: 'Show electricity by source for eight countries as grouped bars, stacked bars and one pie per country, and answer the same three questions. The pie shows “about a quarter” at a glance; only the bottom part of a stack stands on a common line. Drag another source to the bottom and see your answers change.' },
        { num: '4.3', kind: 'Principle', name: 'Size a circle by its area', deps: ['psych-3.2', 'dviz-2.1'], refs: ['Wilke §17.3'],
          pic: 'Type two values and set the circles by radius, by area, and by an area corrected for how eyes underestimate it. A meter compares the drawn ratio and the seen ratio with the true one. Which correction would you print?' },
        { num: '4.4', kind: 'Method', name: 'Paired dots and slope lines for before and after', deps: ['dviz-4.1'], refs: ['Wilke §12.4', 'Wilke §23.3'],
          pic: 'Compare under-five mortality in 1990 and now, for twelve countries that you choose, as two bar charts, as paired dots and as slopes. Hunt for the country that fell most, the one that fell least and any that rose, and note which drawing gave each away.' },
        { num: '4.5', kind: 'Method', name: 'Mosaic plots of two-way tables', deps: ['causal-4.4', 'stat-6.15'], refs: ['Wilke §11.2'],
          pic: 'Slice a square by department, then by gender, then by admission, using the 1973 graduate admissions of six Berkeley departments. The large overall gap shrinks or turns round once you cut by department first. Set the cuts to line up and you have drawn independence.' },
        { num: '4.6', kind: 'Method', name: 'Triangle plots for three shares', deps: ['cg-1.6'], refs: ['Howarth 1996'],
          pic: 'Drag a point inside a triangle and read three shares that always make 100 per cent. Place soils by sand, silt and clay, then add a fourth part and discover why the picture breaks.' },
        { num: '4.7', kind: 'Concept', name: 'Why Venn diagrams run out of room', deps: ['phil-1.2'], refs: ['Munzner ch. 7'],
          pic: 'Fit circles whose overlaps should match the real sizes for languages spoken by a group of people. Two sets work; three circles often cannot match. Slide to four and five sets and count the regions you would need.' },
        { num: '4.8', kind: 'Paper', name: 'UpSet: Visualization of Intersecting Sets',
          paper: { authors: 'Alexander Lex, Nils Gehlenborg, Hendrik Strobelt, Romain Vuillemot and Hanspeter Pfister', year: 2014, title: 'UpSet: Visualization of Intersecting Sets',
                   venue: 'IEEE Transactions on Visualization and Computer Graphics 20 (12): 1983–1992', doi: '10.1109/TVCG.2014.2346248' },
          introduces: [], deps: ['dviz-4.7'], refs: ['Munzner ch. 7'],
          pic: 'Turn the overlaps of six sets into a matrix of dots with bars above. Sort by size or by number of sets, and answer the question that defeated your circles in the last lesson.' },
        { num: '4.9', kind: 'Method', name: 'Bertin’s reorderable matrix', deps: ['dviz-3.10'], refs: ['Wilke §6.3', 'Munzner ch. 7'],
          pic: 'Swap rows and columns of a shaded table of towns and services, by hand, until a diagonal appears, as Jacques Bertin did with cards and rods. Then let a sorting rule try, and compare whose order tells more.' },
        { num: '4.10', kind: 'Paper', name: 'Rudiments of Numeracy',
          paper: { authors: 'A. S. C. Ehrenberg', year: 1977, title: 'Rudiments of Numeracy', venue: 'Journal of the Royal Statistical Society, Series A 140 (3): 277–297', doi: '10.2307/2344922' },
          introduces: [], deps: ['psych-9.4', 'dviz-1.2', 'dviz-3.10'], refs: ['Wilke §22.3'],
          pic: 'Start from a crowded government table with six decimals and apply Ehrenberg’s rules one by one: round, reorder, swap rows and columns, add averages. A timer shows how fast you find the pattern after each. Then vote on whether his claim, that a good table can beat a chart, holds for this case.' },
        { num: '4.11', kind: 'Method', name: 'Words as data: clouds, bars and their context', deps: ['ling-4.1', 'dviz-4.1', 'dviz-4.3'], refs: ['Silge & Robinson ch. 1, 3', 'Hearst et al. 2020'],
          pic: 'Count the words of two public-domain tales and draw them as a cloud and as sorted bars. Race to find the third most common word, and see long words look more important than short ones. Remove everyday words and the message changes; click a word to read the sentences it came from. Then try a text in Chinese or Thai, where someone must first decide where words end.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Distributions',
      summary: String.raw`An average is one number; the data are many. This chapter shows ways to draw how values spread, from a handful of points to millions. Every method hides something: bins depend on where they start, smooth curves run past the edges, and boxes swallow two humps. You learn to break each of them and to pick the drawing that fits the size and shape of the data.`,
      items: [
        { num: '5.1', kind: 'Method', name: 'Strip plots, jitter and swarms', deps: ['dviz-2.1'], refs: ['Wilke §9.1', 'Wilke §18.1'],
          pic: 'Drop 5, then 50, then all 342 weighed penguins onto a line, and go on to 5,000 birds drawn again from the same list. Add random jitter, then pack the points into a swarm, and find the size at which each method fails. Ask a friend what the sideways spread means.' },
        { num: '5.2', kind: 'Method', name: 'Histograms and the choice of bins', deps: ['dviz-5.1'], refs: ['Wilke §7.1'],
          pic: 'Slide bin width and starting point over 272 waiting times of the Old Faithful geyser. Two humps appear, merge and shatter. Then hunt for a starting point that changes the story while the width stays the same.' },
        { num: '5.3', kind: 'Algorithm', name: 'Automatic bin widths and when they fail', deps: ['dviz-5.2', 'stat-14.7'], refs: ['Wilke §7.1'],
          pic: 'Race the rules of Sturges, Scott, and Freedman and Diaconis on data you shape: a bell, two peaks, a long tail. See which rule merges the peaks and which drowns in noise as the sample grows.' },
        { num: '5.4', kind: 'Method', name: 'The box plot, and what it hides', deps: ['dviz-5.1', 'stat-1.4'], refs: ['Wilke §9.1'],
          pic: 'Drag points and watch median, hinges, whiskers and flagged points respond. Then the challenge: build one-humped, two-humped and gapped data that all give exactly the same box.' },
        { num: '5.5', kind: 'Method', name: 'Density curves and their edges', deps: ['stat-14.6', 'dviz-5.2'], refs: ['Wilke §7.1'],
          pic: 'Smooth the ages of Titanic passengers until the curve promises people younger than zero. Compare fixes: cut, reflect, or go back to bars. Then check what the height of the curve does and does not mean.' },
        { num: '5.6', kind: 'Method', name: 'Violins, ridges and rainclouds', deps: ['dviz-5.5', 'dviz-5.4'], refs: ['Wilke §9.1', 'Wilke §9.2'],
          pic: 'Show daily temperatures for twelve months as violins, as overlapping ridges and as clouds with their raw drops. Shrink one group to six points: the smooth shape stays confident, and only the drops admit how little is there.' },
        { num: '5.7', kind: 'Method', name: 'Cumulative curves: read any percentile', deps: ['stat-1.4'], refs: ['Wilke §8.1'],
          pic: 'Slide a line across the cumulative curve of household sizes or finishing times and read “what share is below?” with no bins to choose. Then sketch the histogram that belongs to a given curve and check your guess.' },
        { num: '5.8', kind: 'Method', name: 'Quantile–quantile plots', deps: ['dviz-5.7', 'stat-1.13'], refs: ['Wilke §8.3'],
          pic: 'Shape a sample by hand (shift, stretch, skew, fat tails) and see each change bend the line of matched quantiles in its own way. Then diagnose four hidden samples from their plots alone.' },
        { num: '5.9', kind: 'Method', name: 'The ladder of powers: re-expressing skewed data', deps: ['dviz-3.1', 'dviz-5.8'], refs: ['Wilke §8.2'],
          pic: 'Climb from square through root and logarithm to reciprocal while city populations change from a spike into a balanced hump. Choose a rung, then translate your finding back into plain units for a reader.' },
        { num: '5.10', kind: 'Paper', name: 'Beyond Bar and Line Graphs',
          paper: { authors: 'Tracey L. Weissgerber, Natasa M. Milic, Stacey J. Winham and Vesna D. Garovic', year: 2015, title: 'Beyond Bar and Line Graphs: Time for a New Data Presentation Paradigm',
                   venue: 'PLOS Biology 13 (4): e1002128', doi: '10.1371/journal.pbio.1002128' },
          introduces: [], deps: ['dviz-5.1', 'dviz-4.1'], refs: ['Wilke §9.1'],
          pic: 'One bar with an error bar, four hidden samples: an even spread, two clumps, one outlier, unequal sizes. Reveal the points, then arrange your own six points so that the bar tells a lie.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Relations and many variables',
      summary: String.raw`Two measured variables make a scatterplot, and the scatterplot soon fills up. The chapter begins with overlap, trend lines and leftovers, then goes past two dimensions with linked panels, parallel axes, projections and even cartoon faces. Projections to a flat page always tear or squeeze something. You learn to ask what a cluster on the page really promises.`,
      items: [
        { num: '6.1', kind: 'Method', name: 'The scatterplot: see the form, not just the number', deps: ['dviz-2.8', 'stat-12.13'], refs: ['Wilke §12.1'],
          pic: 'Guess the correlation of ten clouds and see your score. Then drag one far point and watch the number leap while the picture explains why.' },
        { num: '6.2', kind: 'Method', name: 'Overplotting: transparency, bins and contours', deps: ['dviz-6.1', 'dviz-5.2'], refs: ['Wilke ch. 18'],
          pic: 'Pour 50,000 diamonds or flights into one plot until it is a black blob. Try smaller dots, see-through dots, hexagonal bins and contours, and find the thin second band that each method shows or loses.' },
        { num: '6.3', kind: 'Method', name: 'Smooth trend lines and how far to trust them', deps: ['dviz-6.1', 'stat-14.8'], refs: ['Wilke §14.1'],
          pic: 'Slide the window of a local fit across a cloud of points and see each fitted value being made. Too wide and a real dip vanishes; too narrow and noise becomes news. Then cover the last tenth of the data and watch the end of the line swing.' },
        { num: '6.4', kind: 'Paper', name: 'Robust Locally Weighted Regression',
          paper: { authors: 'William S. Cleveland', year: 1979, title: 'Robust Locally Weighted Regression and Smoothing Scatterplots', venue: 'Journal of the American Statistical Association 74 (368): 829–836', doi: '10.1080/01621459.1979.10481038' },
          introduces: [], deps: ['stat-14.8', 'stat-5.13'], refs: ['Wilke §14.1'],
          pic: 'Drop wild points into a smooth pattern and step through the reweighting rounds: each pass lowers the vote of points with large leftovers. Find how many bad points it takes to win.' },
        { num: '6.5', kind: 'Method', name: 'Plot the leftovers: residuals', deps: ['stat-12.2', 'dviz-6.3'], refs: ['Healy ch. 6'],
          pic: 'Fit a line to data that look straight, then plot what remains, magnified. A curve, a fan or a step in time appears. Match four residual plots to four hidden faults and repair one.' },
        { num: '6.6', kind: 'Method', name: 'Scatterplot matrices, correlograms and brushing', deps: ['dviz-6.1', 'dviz-3.11'], refs: ['Wilke §12.2', 'Munzner ch. 12'],
          pic: 'All pairs of four penguin measurements stand in a grid. Shrink each panel to one coloured cell for its correlation, and find a pair whose cell looks dull although the plot shows three clear groups. Then paint over points in one panel and see them light up in all: the brush, described by Richard Becker and William Cleveland in 1987.' },
        { num: '6.7', kind: 'Method', name: 'Parallel coordinates', deps: ['cg-4.6', 'dviz-3.10'], refs: ['Munzner ch. 7'],
          pic: 'Move a point in a scatterplot and see it as a line between two upright axes; a straight line of points becomes a bundle through one spot. Rotate the line until a slope of one sends the spot to infinity, as Alfred Inselberg explained in 1985. Then reorder and flip five axes until crossings turn into a readable pattern.' },
        { num: '6.8', kind: 'Method', name: 'Reading t-SNE and UMAP maps with care', deps: ['nla-1.10', 'psych-3.10', 'cg-6.8'], refs: ['Munzner ch. 13'],
          pic: 'Run a neighbour embedding on data you know: one round cloud, two clusters, a ring. Change the perplexity and the random start, and list what stays (who is near whom) and what is invented (gaps, sizes, even clusters in pure noise).' },
        { num: '6.9', kind: 'Method', name: 'Heat maps sorted by clustering', deps: ['bioinf-12.4', 'dviz-4.9'], refs: ['Munzner ch. 7'],
          pic: 'Sort a grid of nations and foods, or of genes and samples, with trees on its sides. Change the distance and the linkage and blocks form or dissolve. Then flip the branches of the tree: same clustering, very different-looking map.' },
        { num: '6.10', kind: 'Paper', name: 'The Use of Faces to Represent Points in k-Dimensional Space',
          paper: { authors: 'Herman Chernoff', year: 1973, title: 'The Use of Faces to Represent Points in k-Dimensional Space Graphically', venue: 'Journal of the American Statistical Association 68 (342): 361–368', doi: '10.1080/01621459.1973.10482434' },
          introduces: [], deps: ['dviz-2.1'], refs: ['Munzner ch. 5'],
          pic: 'Map variables to eyes, mouth and head shape and sort the faces into groups. Then reassign the same variables: your groups change, because a mouth counts for more than an ear. Discuss what happens when the cases are people or places.' },
        { num: '6.11', kind: 'Paper', name: 'A Method of Fractile Graphical Analysis',
          paper: { authors: 'P. C. Mahalanobis', year: 1960, title: 'A Method of Fractile Graphical Analysis', venue: 'Econometrica 28 (2): 325–351', doi: '10.2307/1907724' },
          introduces: [], deps: ['dviz-5.7', 'dviz-6.3'], refs: ['Friendly & Wainer'],
          pic: 'Rank households by spending, cut them into equal groups and join the group averages, twice, from two half samples. The strip between the two lines is a drawn error. Compare two invented survey years, as Mahalanobis did for India’s National Sample Survey, and judge if the gap beats the strip.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Time',
      summary: String.raw`Time runs one way, but it also repeats, pauses and branches. A line is the usual answer, and it carries hidden claims: that the points connect, that the chosen window is fair, that two axes belong together. This chapter tests those claims on cherry blossoms, sunspots, lynx, trains and lives. It ends with an experiment on whether moving charts help.`,
      items: [
        { num: '7.1', kind: 'Method', name: 'When may you join the dots?', deps: ['dviz-2.10', 'dviz-3.4'], refs: ['Wilke §13.1'],
          pic: 'Connect yearly, unevenly spaced and unordered values and hear the claim each line makes (“it was here in between”). Space the points by row instead of by date and a slow change turns sudden. Then take the Kyoto cherry-blossom record, which starts in the year 812 and is full of gaps, and decide where the line must break.' },
        { num: '7.2', kind: 'Method', name: 'Index charts and the choice of base year', deps: ['dviz-7.1'], refs: ['Heer et al. 2010'],
          pic: 'Set prices of rice, wheat and maize to 100 in a year you choose by dragging. Every line passes through the same point, and the winner changes with the base. Then try a log axis, where the base no longer matters to the shape.' },
        { num: '7.3', kind: 'Phenomenon', name: 'Two y-axes can prove anything', deps: ['dviz-3.1', 'causal-7.11'], refs: ['Wilke §13.3'],
          pic: 'Two unrelated series, two axes: stretch and slide until they “match”, then until they “diverge”, and collect both headlines. Undo the trick with index lines, two panels or a scatterplot.' },
        { num: '7.4', kind: 'Method', name: 'Connected scatterplots: time as a path', deps: ['dviz-6.1', 'dviz-7.1'], refs: ['Wilke §13.3'],
          pic: 'Send hare and lynx numbers, or unemployment and inflation, along a path through the plane. Predict which way a loop turns when one series lags behind the other, then set the lag and check.' },
        { num: '7.5', kind: 'Method', name: 'Cycle plots: every January side by side', deps: ['dviz-3.11', 'dviz-7.1'], refs: ['Wilke §14.3'],
          pic: 'Regroup monthly carbon dioxide or airline passengers so that all Januaries stand together. The season and the trend inside each month come apart. Find the month that changed most, which the ordinary line kept hidden.' },
        { num: '7.6', alias: 'ops-4.1', name: 'Splitting a series: trend, season, remainder' },
        { num: '7.7', kind: 'Method', name: 'Calendars and spirals: folding time', deps: ['dviz-3.5', 'dviz-7.1'], refs: ['Munzner ch. 7'],
          pic: 'Wind invented daily travel counts for three cities into a spiral with a turn of 7, 29.5 or 365 days. At the right turn the peaks snap into a spoke. Then lay the same days out in Gregorian, Islamic and Hebrew calendars: which festival stays in one place, and which one drifts?' },
        { num: '7.8', kind: 'Paper', name: 'Stacked Graphs: Geometry & Aesthetics',
          paper: { authors: 'Lee Byron and Martin Wattenberg', year: 2008, title: 'Stacked Graphs – Geometry & Aesthetics', venue: 'IEEE Transactions on Visualization and Computer Graphics 14 (6): 1245–1252', doi: '10.1109/TVCG.2008.166' },
          introduces: [], deps: ['dviz-4.2', 'dviz-2.6'], refs: ['Munzner ch. 7'],
          pic: 'Pile music or name counts into a stream. Move the baseline from flat to centred to least-wiggle, and reorder the layers, while a meter adds up false slopes. Then try to read one inner layer correctly.' },
        { num: '7.9', kind: 'Invention', name: 'The train graph: a timetable as sloping lines', deps: ['dviz-7.1', 'mech-1.1'], refs: ['Friendly & Wainer'], pic: 'Draw trains as lines on distance and time, as on the Paris–Lyon plate that Étienne-Jules Marey made famous in his book on the graphic method. Steeper is faster, flat is a stop, and crossings are meetings. Read off the slowest stretch and the place where one train overtakes another, then try to find both in the printed table of times.' },
        { num: '7.10', kind: 'Invention', name: 'Lifelines: Priestley’s Chart of Biography (1765)', deps: ['dviz-7.1'], refs: ['Friendly & Wainer'],
          pic: 'Lay out lives as bars, with dots where dates are unsure, as Joseph Priestley did for some two thousand names. Ask who could have met whom. Then count which regions his list covers, and add people he left out, such as Ibn Sīnā or Murasaki Shikibu if they are missing.' },
        { num: '7.11', kind: 'Paper', name: 'Effectiveness of Animation in Trend Visualization',
          paper: { authors: 'George Robertson, Roland Fernandez, Danyel Fisher, Bongshin Lee and John Stasko', year: 2008, title: 'Effectiveness of Animation in Trend Visualization',
                   venue: 'IEEE Transactions on Visualization and Computer Graphics 14 (6): 1325–1332', doi: '10.1109/TVCG.2008.125' },
          introduces: [], deps: ['dviz-3.11', 'psych-8.10'], refs: ['Munzner ch. 11'],
          pic: 'Answer questions about Gapminder bubbles as a film, as trails and as small multiples, and log your time and errors. Compare your result with the study: people liked the film, but it cost accuracy in analysis.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Maps of data, fields and volumes',
      summary: String.raw`A map lends data the authority of place. Yet large empty areas shout, small crowded ones whisper, and the colour classes decide what looks normal. You redraw the same figures as shades, dots, circles and tiles, and see each map tell another tale. The chapter then turns to winds and solid data, and it asks who draws the borders and what should stay off the map.`,
      items: [
        { num: '8.1', kind: 'Method', name: 'Choropleth maps and class breaks', deps: ['dviz-3.7', 'dviz-5.2'], refs: ['Wilke §15.3'],
          pic: 'Drag the class breaks under a histogram and watch a map of literacy redraw. Compare equal steps, equal counts and natural breaks, and make the same data look like a crisis and like calm.' },
        { num: '8.2', kind: 'Principle', name: 'Counts map people, rates map risk', deps: ['dviz-8.1', 'epi-1.1'], refs: ['Healy ch. 7'],
          pic: 'Map the number of anything, from hospitals to complaints, and get the population map again and again. Choose a denominator (people, area, households, those exposed) and see a new pattern appear, or a ratio with no meaning.' },
        { num: '8.3', kind: 'Phenomenon', name: 'Small places top and bottom every ranking', deps: ['dviz-8.2', 'stat-1.3'], refs: ['Healy ch. 7'],
          pic: 'Give every county exactly the same true risk and simulate a year. The darkest and the lightest counties are both small ones. Plot rate against population to see the funnel, then pull the noisy rates towards the average and redraw.' },
        { num: '8.4', kind: 'Method', name: 'Circles, dots and the false address', deps: ['dviz-4.3', 'dviz-8.2'], refs: ['Munzner ch. 8'],
          pic: 'Show the same census counts as sized circles and as one dot per hundred people. Scatter the dots at random inside each district, then learn that readers take a dot for a house. Fix it with land use, or say so on the map.' },
        { num: '8.5', kind: 'Method', name: 'Tile grids and cartograms: one place, one size', deps: ['geog-7.7', 'dviz-8.1'], refs: ['Wilke §15.4', 'Healy ch. 7'],
          pic: 'Swap a map of Africa’s states for equal tiles that you place yourself. A score counts broken borders and lost directions. Compare with a cartogram by population: what does each let you find, and whom does each make visible?' },
        { num: '8.6', kind: 'Method', name: 'Hot-spot maps and the size of the blur', deps: ['stat-14.6', 'dviz-8.2'], refs: ['Munzner ch. 8'],
          pic: 'Smooth invented incident points into a glowing map. Widen the radius and one hot spot becomes a town; divide by how many people are there and it may vanish. Points on streets rather than on open ground break the method again.' },
        { num: '8.7', kind: 'Hypothesis', name: 'Whose border does the map show? (contested)', deps: ['dviz-8.1'], refs: ['Natural Earth, boundary policy'],
          pic: 'Load the same Natural Earth base map under the points of view that it offers for different governments. Lines move, dash or vanish, and totals per country change with them. Write the note that a fair data map needs, without the page taking a side.' },
        { num: '8.8', kind: 'Method', name: 'Hiding people in a map: noise and grouping', deps: ['geog-8.6', 'dviz-8.4'], refs: ['Armstrong et al. 1999'],
          pic: 'Take invented patients on an invented street plan. Add random shifts or merge cells until no home can be picked out, and watch the cluster fade with the risk. Find a setting that protects the sparse village as well as the dense town.' },
        { num: '8.9', alias: 'db-12.14', name: 'CARE: who decides what is mapped' },
        { num: '8.10', kind: 'Method', name: 'Drawing a wind: arrows, streamlines, texture', deps: ['vcalc-3.2', 'geog-4.1'], refs: ['Munzner ch. 8'],
          pic: 'Show one wind field as arrows on a grid, as streamlines and as smeared noise. Hunt for the centre of a small storm in each. Then draw the wrong seed points for the streamlines and lose it.' },
        { num: '8.11', kind: 'Paper', name: 'An Historical Account of the Trade Winds, and Monsoons',
          paper: { authors: 'Edmond Halley', year: 1686, title: 'An Historical Account of the Trade Winds, and Monsoons, Observable in the Seas between and near the Tropicks, with an Attempt to Assign the Physical Cause of the Said Winds',
                   venue: 'Philosophical Transactions of the Royal Society of London 16 (183): 153–168', doi: '10.1098/rstl.1686.0026' },
          introduces: [], deps: ['dviz-1.1', 'dviz-8.10'], refs: ['Friendly & Wainer'],
          pic: 'Read Halley’s tapering strokes, whose sharp end shows where the wind comes from, and test them against a modern monthly wind climatology. Move the month: where did one chart have to show two monsoons?' },
        { num: '8.12', kind: 'Paper', name: 'Marching Cubes',
          paper: { authors: 'William E. Lorensen and Harvey E. Cline', year: 1987, title: 'Marching Cubes: A High Resolution 3D Surface Construction Algorithm',
                   venue: 'Proceedings of the 14th Annual Conference on Computer Graphics and Interactive Techniques: 163–169', doi: '10.1145/37401.37422' },
          introduces: [], deps: ['geog-7.5', 'imaging-3.13'], refs: ['Munzner ch. 8'],
          pic: 'Do it flat first: mark the corners of each square above a threshold and join the edges. Then step through cubes of a small solid grid. Slide the threshold to go from skin to bone, and find the corner pattern with two valid answers, which can leave a hole.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Networks, trees and flows',
      summary: String.raw`Links have no natural place on a page, so every drawing of a network is a choice. You move nodes, count crossings, let springs settle, and find that closeness in the picture may mean nothing. Matrices, layered plots, treemaps and flow diagrams each answer questions that the ball of string cannot.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'One network, many pictures', deps: ['soc-2.1', 'dviz-2.10'], refs: ['Munzner ch. 9'],
          pic: 'Drag the nodes of a fixed ten-person network into a star, a ring and two camps. The links never change. Ask who looks most important each time, then compare with a count that ignores position.' },
        { num: '9.2', kind: 'Algorithm', name: 'Force-directed layout', deps: ['dviz-9.1'], refs: ['Munzner ch. 9'],
          pic: 'Give links springs and nodes a push, and let the co-appearance network of Les Misérables settle. Restart from other positions: groups return, but left, right and distance do not. Find a graph on which it gets stuck.' },
        { num: '9.3', kind: 'Principle', name: 'Fewer crossings help readers', deps: ['dviz-9.1', 'top-10.8'], refs: ['Munzner ch. 9'],
          pic: 'Untangle a graph by hand against a crossing counter, then answer path questions on tidy and tangled versions. See why Helen Purchase’s 1997 tests ranked crossings above bends and symmetry, and meet a small graph that no hand can free. Her graphs were small, so test a larger one too.' },
        { num: '9.4', kind: 'Algorithm', name: 'Tidy tree drawings', deps: ['graph-1.5.1a', 'dviz-9.3'], refs: ['Munzner ch. 9'],
          pic: 'Place the children, centre the parent, slide whole subtrees together until they touch. Break each rule on its own, then compare your width with that of the 1981 method of Reingold and Tilford.' },
        { num: '9.5', kind: 'Algorithm', name: 'Layered drawings of directed networks', deps: ['dviz-9.3', 'algo-8.11'], refs: ['Munzner ch. 9'],
          pic: 'Turn a food web or a set of course prerequisites into layers so that arrows flow down. Then swap neighbours row by row to remove crossings, the plan of Kozo Sugiyama, Shojiro Tagawa and Mitsuhiko Toda from 1981. Add a loop and see which arrow must run uphill.' },
        { num: '9.6', kind: 'Method', name: 'Matrix or links? Reading a network as a grid', deps: ['graph-1.9.5a', 'dviz-4.9', 'dviz-9.1'], refs: ['Munzner ch. 9'],
          pic: 'Toggle between a node–link picture and a grid of filled cells. Reorder the rows until friend groups become blocks. Time yourself on “is A linked to B?” and “find a path from A to F”: each view wins one.' },
        { num: '9.7', kind: 'Method', name: 'Taming the hairball', deps: ['dviz-9.2', 'soc-3.6', 'soc-3.1'], refs: ['Munzner ch. 13'],
          pic: 'Load an invented airline network that fills the page. Cut weak links, merge groups, or keep only a backbone, with counters for what is lost. Discover that a simple cut-off quietly deletes every small airport first.' },
        { num: '9.8', kind: 'Method', name: 'Treemaps and other nested areas', deps: ['dviz-2.4', 'graph-1.5.1a'], refs: ['Wilke §11.2', 'Munzner ch. 9'],
          pic: 'Divide a rectangle by a country’s budget, then by its parts. Compare slices with near-square tiles and with a ring of nested arcs. Judge two equal areas of different shape and see what long thin tiles cost you.' },
        { num: '9.9', kind: 'Paper', name: 'Tree Visualization with Tree-Maps',
          paper: { authors: 'Ben Shneiderman', year: 1992, title: 'Tree Visualization with Tree-Maps: 2-d Space-Filling Approach', venue: 'ACM Transactions on Graphics 11 (1): 92–99', doi: '10.1145/102377.115768' },
          introduces: ['dviz-9.8'], deps: ['graph-1.5.1a'], refs: ['Munzner ch. 9'],
          pic: 'Fill a disk with files and find the folder that eats the space, first from a tree outline, then from the slice-and-dice picture of the paper. Add files until the slices are too thin, and swap in the squarified rule of 2000.' },
        { num: '9.10', kind: 'Method', name: 'Alluvial plots: following groups through stages', deps: ['energy-1.2', 'dviz-4.5'], refs: ['Wilke §11.4'],
          pic: 'Track passengers of the Titanic, or pupils across school types, as ribbons through several cuts. Reorder the stages and blocks to reduce tangles. Then the limit: ask where one group ended after three stages, and see when the ribbons cannot say.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Showing uncertainty',
      summary: String.raw`Most numbers come with doubt, and most charts leave it out. When doubt is shown, readers often misread it, experts included. This chapter puts familiar signs, such as error bars, cones and fans, to the test, and tries forms that use counting and motion instead. It ends with holes in the data and with two tests of whether a pattern found by eye is there at all.`,
      items: [
        { num: '10.1', kind: 'Concept', name: 'Three error bars that look the same', deps: ['stat-8.3', 'stat-9.3', 'dviz-4.1'], refs: ['Wilke §16.2'],
          pic: 'One bar, three meanings: spread of the data, standard error, confidence interval. Raise the sample size and see one stay while two shrink. Then read four unlabelled figures and say what you cannot know.' },
        { num: '10.2', kind: 'Paper', name: 'Researchers Misunderstand Confidence Intervals',
          paper: { authors: 'Sarah Belia, Fiona Fidler, Jennifer Williams and Geoff Cumming', year: 2005, title: 'Researchers Misunderstand Confidence Intervals and Standard Error Bars',
                   venue: 'Psychological Methods 10 (4): 389–396', doi: '10.1037/1082-989X.10.4.389' },
          introduces: [], deps: ['dviz-10.1', 'stat-6.13'], refs: ['Wilke §16.2'],
          pic: 'Take the task given to published researchers: move one group until the two just differ at the 5 per cent level, once with interval bars and once with standard error bars. The true limit lies where interval bars still overlap, which few expect; your placement joins the pattern that the paper found.' },
        { num: '10.3', kind: 'Phenomenon', name: 'Within-the-bar bias', deps: ['dviz-10.1', 'dviz-3.3'], refs: ['Wilke §16.2', 'Newman & Scholl 2012'],
          pic: 'A mean is drawn as a bar or as a dot. Rate how likely values are just above and just below it. People favour points inside the bar, as George Newman and Brian Scholl showed in 2012, although both sides are equally likely.' },
        { num: '10.4', kind: 'Method', name: 'Graded bands instead of hard edges', deps: ['dviz-10.1', 'stat-10.8'], refs: ['Wilke §16.2', 'Wilke §16.3'],
          pic: 'Replace one interval by nested 50, 80 and 95 per cent bands, then by a fade. Bet on where the next value falls with each version, and see whether your bets become better matched to the odds.' },
        { num: '10.5', kind: 'Method', name: 'Count the dots: chances as frequencies', deps: ['dviz-5.7', 'epi-2.3'], refs: ['Wilke §16.1', 'Kay et al. 2016'],
          pic: 'A bus arrives at an uncertain time, shown as a curve or as twenty equally likely dots. Decide when to leave home and count the buses you miss. The test follows work by Matthew Kay and colleagues in 2016.' },
        { num: '10.6', kind: 'Paper', name: 'Hypothetical Outcome Plots',
          paper: { authors: 'Jessica Hullman, Paul Resnick and Eytan Adar', year: 2015, title: 'Hypothetical Outcome Plots Outperform Error Bars and Violin Plots for Inferences about Reliability of Variable Ordering',
                   venue: 'PLOS ONE 10 (11): e0142444', doi: '10.1371/journal.pone.0142444' },
          introduces: [], deps: ['dviz-10.1', 'dviz-7.11'], refs: ['Wilke §16.4'],
          pic: 'Watch outcomes flicker, one possible world per frame, and estimate how often B beats A. Then judge from error bars. Set the frame rate, or step by hand if motion troubles you, and compare your two errors.' },
        { num: '10.7', kind: 'Phenomenon', name: 'The hurricane cone is not the size of the storm', deps: ['geo-10.4', 'stat-8.12'], refs: ['NHC, forecast cone'],
          pic: 'Build the forecast cone from circles sized to hold two thirds of the track errors of the last five years, the rule of the US National Hurricane Center. Send a hundred simulated storms along it: at any forecast hour about a third of the centres lie outside. Add wind and rain fields far wider than the cone, then pick who should prepare, first from the cone, then from the tracks.' },
        { num: '10.8', kind: 'Method', name: 'Fan charts and bundles of futures', deps: ['dviz-10.4', 'dviz-7.1', 'demo-1.10'], refs: ['Wilke §16.3'],
          pic: 'Grow a population or inflation forecast as a fan and as a bundle of separate paths. Ask for the chance of two bad years in a row: only the paths can tell. Then overlay what really happened for some old forecasts.' },
        { num: '10.9', kind: 'Method', name: 'Ranks with doubt: league tables', deps: ['dviz-8.3', 'stat-10.15'], refs: ['Spiegelhalter 2005'],
          pic: 'Rank forty invented hospitals of equal quality. Redraw another year and winners fall. Add intervals for the rank itself, then use the funnel plot that David Spiegelhalter proposed to separate the unusual from the merely small.' },
        { num: '10.10', kind: 'Method', name: 'Show the holes: missing data', deps: ['dviz-7.1', 'epi-6.2'], refs: ['Healy ch. 7'],
          pic: 'Hide gaps by joining, by zero, by an average or by leaving them out, and collect four stories from one series. Then map which countries lack birth or death records, and see how a blank looks like good news until you mark it.' },
        { num: '10.11', kind: 'Method', name: 'The line-up test: can you find the real data?', deps: ['stat-7.13', 'dviz-6.1'], refs: ['Buja et al. 2009'],
          pic: 'One real plot hides among nineteen made by shuffling. If you can pick it out, the pattern has passed a test at one in twenty, the idea of Andreas Buja, Dianne Cook and colleagues (2009). Train first on twenty plots of pure noise, and note every pattern that you believed.' },
        { num: '10.12', kind: 'Method', name: 'Explore on one half, confirm on the other', deps: ['stat-7.5', 'dviz-10.11', 'dviz-6.6'], refs: ['Tukey 1980', 'Healy ch. 1'],
          pic: 'Slice an invented survey any way you like, by age, region or year, and pin the most striking chart you find. Then open the half of the data that was locked away and redraw it: most finds fade, one planted effect stays. A counter shows how many charts you tried. John Tukey asked for both kinds of work, exploring and confirming.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Charts that mislead',
      summary: String.raw`A chart can be false in every line, or true in every number and still mislead. You get the liar’s tools (cut axes, picked windows, fake depth, loaded titles) and then the means to undo each one. Some famous rules of good taste are tested as well, and not all of them survive. The aim is a habit: ask what the chart would look like if the story were wrong.`,
      items: [
        { num: '11.1', kind: 'Concept', name: 'The lie factor', deps: ['dviz-3.3', 'dviz-4.3'], refs: ['Tufte ch. 2'],
          pic: 'Measure the change shown on the page and the change in the data, and divide. Audit a set of public-domain and rebuilt charts, sort them by the result, then find one with a factor of one that still misleads.' },
        { num: '11.2', kind: 'Hypothesis', name: 'Is a cut axis a lie? (contested)', deps: ['dviz-3.3', 'dviz-11.1'], refs: ['Wilke §17.1', 'Correll et al. 2020'],
          pic: 'Rate how serious a difference looks while the axis start moves, with bars, lines and a zigzag break as warning. Compare with Correll, Bertini and Franconeri (2020), who found that the effect survives such warnings. Then plot body temperature from zero and see the opposite harm.' },
        { num: '11.3', kind: 'Method', name: 'Picking the window', deps: ['dviz-7.1', 'stat-7.5'], refs: ['Healy ch. 1'],
          pic: 'Drag a start and an end over global temperature or a share index and hunt for the most misleading fair-looking trend. A small map of all start and end years shows how rare your choice is.' },
        { num: '11.4', kind: 'Phenomenon', name: 'The third dimension that carries nothing', deps: ['cg-8.3', 'dviz-2.4'], refs: ['Wilke ch. 26'],
          pic: 'Tilt a 3-D pie so that the front slice grows, and spin 3-D columns until one hides another. Judge the values before and after. Then a case where depth earns its place: a surface that you can turn yourself.' },
        { num: '11.5', kind: 'Event', name: 'The upside-down chart of Florida gun deaths (2014)', deps: ['dviz-2.2', 'dviz-7.1'], refs: ['LiveScience 2014'],
          pic: 'Read a rebuilt version of the Reuters chart whose axis grows downwards, and write down the trend before you look closely. Flip the axis, colour and baseline one by one to find what fooled you. The designer named a stylistic model, not a wish to deceive: what should an editor check?' },
        { num: '11.6', kind: 'Method', name: 'Running totals only go up', deps: ['dviz-7.1', 'epi-1.11'], refs: ['Wilke §13.1'],
          pic: 'Switch one epidemic or sales series between total so far, new per day and change in the new. A fall in business is invisible in the total. Match headlines to the version they came from.' },
        { num: '11.7', kind: 'Phenomenon', name: 'The title tells you what to see', deps: ['behav-3.3', 'dviz-3.12'], refs: ['Wilke §22.1'],
          pic: 'One chart, three titles: neutral, alarmed, relieved. Choose one, wait through a short task, and then recall the trend. Next, write a title that states the finding and its limit in under twelve words.' },
        { num: '11.8', kind: 'Event', name: 'Challenger, 1986: which chart for that night?', deps: ['stat-13.10', 'dviz-6.1'], refs: ['Tufte', 'Robison et al. 2002'], pic: 'Take the flight records on O-ring damage as a pile of cards and arrange them by date, by rocket and by temperature, to see which order shows the danger. Then weigh a dispute with care, because seven people died: Edward Tufte faulted the engineers’ charts, while Wade Robison, the engineer Roger Boisjoly and colleagues replied in 2002 that he misread what they knew and argued that night.' },
        { num: '11.9', kind: 'Principle', name: 'The data–ink ratio (contested)', deps: ['dviz-11.1'], refs: ['Tufte ch. 4', 'Wilke §23.4'],
          pic: 'Erase a cluttered chart one element at a time, with a ratio meter and a reader’s speed beside it. The meter keeps rising after the speed has stopped. Find the point where one more erasure starts to hurt.' },
        { num: '11.10', kind: 'Paper', name: 'Useful Junk?',
          paper: { authors: 'Scott Bateman, Regan L. Mandryk, Carl Gutwin, Aaron Genest, David McDine and Christopher Brooks', year: 2010, title: 'Useful Junk? The Effects of Visual Embellishment on Comprehension and Memorability of Charts',
                   venue: 'Proceedings of the SIGCHI Conference on Human Factors in Computing Systems: 2573–2582', doi: '10.1145/1753326.1753716' },
          introduces: [], deps: ['dviz-11.9'], refs: ['Healy ch. 1'],
          pic: 'Study plain and decorated charts, do something else, and then recall topic, values and message. Compare with the small study of 2010, then vary the number of people in a simulation: how firm is a result from twenty readers?' },
        { num: '11.11', kind: 'Paper', name: 'How to Display Data Badly',
          paper: { authors: 'Howard Wainer', year: 1984, title: 'How to Display Data Badly', venue: 'The American Statistician 38 (2): 137–147', doi: '10.1080/00031305.1984.10483186' },
          introduces: [], deps: ['dviz-11.1'], refs: ['Healy ch. 1'],
          pic: 'Follow Wainer’s mocking rules and ruin a good chart in as few moves as you can: hide the data, blur the scale, change it half-way, order it badly. Then hand it on and see if the next reader can repair it.' },
        { num: '11.12', kind: 'Method', name: 'Getting the numbers back out of a picture', deps: ['dviz-1.1', 'dviz-3.1'], refs: ['Drevon et al. 2017'],
          pic: 'Click two points on each axis of a scanned public-domain chart, trace the curve and export the values. Test your error on a chart with known data, then redraw the numbers in a fairer form and see if the claim stands.' },
        { num: '11.13', kind: 'Method', name: 'A checklist for reading any chart', deps: ['dviz-11.1', 'dviz-11.3', 'dviz-8.2', 'dviz-10.10'], refs: ['Healy ch. 1'],
          pic: 'Ten charts, some sound and some not. Spend a limited number of checks (source, denominator, axis, window, missing data, doubt) and give a verdict. The score punishes calling a good chart a lie as much as trusting a bad one.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Interaction, stories and access',
      summary: String.raw`A chart is finished only when someone can use it. This chapter adds the reader: the questions they click, the path a story lays for them, the script they read, and the senses they use. Charts are rebuilt for colour-blind eyes, for keyboards, for ears and for fingers. Designers can be wrong at many levels, so the last lessons test charts with people and not by taste.`,
      items: [
        { num: '12.1', kind: 'Method', name: 'Overview first, zoom and filter, details on demand', deps: ['dviz-1.3', 'dviz-6.2'], refs: ['Munzner ch. 11'],
          pic: 'Find three facts among ten thousand earthquakes, starting once from the whole and once from a single close-up. Your clicks are drawn as a path. Then find a task for which the overview was wasted time.' },
        { num: '12.2', kind: 'Paper', name: 'Narrative Visualization',
          paper: { authors: 'Edward Segel and Jeffrey Heer', year: 2010, title: 'Narrative Visualization: Telling Stories with Data', venue: 'IEEE Transactions on Visualization and Computer Graphics 16 (6): 1139–1148', doi: '10.1109/TVCG.2010.179' },
          introduces: [], deps: ['dviz-1.3', 'dviz-11.7'], refs: ['Wilke ch. 29'],
          pic: 'Order six views of one dataset into a story, then set how much the author leads and how much the reader roams. Try the martini glass (led first, free later) and test what a visitor misses under each.' },
        { num: '12.3', kind: 'Phenomenon', name: 'Reading direction shapes the time axis', deps: ['dviz-7.1'], refs: ['Tversky et al. 1991'],
          pic: 'Place stickers for breakfast, lunch and dinner, then compare with the patterns that Barbara Tversky, Sol Kugelmass and Atalia Winter found among writers of English, Hebrew and Arabic. Mirror a chart for a right-to-left page and decide which parts should flip and which should not.' },
        { num: '12.4', kind: 'Method', name: 'Colour is never the only signal', deps: ['art-4.12', 'dviz-3.7'], refs: ['Wilke §19.3', 'Wilke ch. 20'],
          pic: 'View a red–green chart through simulated colour-vision types and try to read it. Add shape, pattern, order or direct labels until it works for all of them, and also in grey print.' },
        { num: '12.5', kind: 'Method', name: 'Describing a chart in words', deps: ['dviz-1.1', 'dviz-11.7'], refs: ['Wilke §22.1'],
          pic: 'Write a text for a chart and hand it to a partner who sees only the words and must redraw it. A tally shows what you gave: type and axes, key numbers, trend, or context. Revise until the drawing comes out right.' },
        { num: '12.6', kind: 'Paper', name: 'Accessible Visualization via Natural Language',
          paper: { authors: 'Alan Lundgard and Arvind Satyanarayan', year: 2022, title: 'Accessible Visualization via Natural Language Descriptions: A Four-Level Model of Semantic Content',
                   venue: 'IEEE Transactions on Visualization and Computer Graphics 28 (1): 1073–1083', doi: '10.1109/TVCG.2021.3114770' },
          introduces: [], deps: ['dviz-12.5'], refs: ['Chartability'],
          pic: 'Take twelve sentences about one chart and drop each into a level: how it is built, its statistics, its overall pattern, its outside story. Predict which levels blind readers and sighted readers will call most useful, then uncover the paper’s rankings. The two groups part most clearly over the outside story, so rewrite one description for each.' },
        { num: '12.7', kind: 'Method', name: 'Walking through a chart by keyboard', deps: ['dviz-12.5', 'dviz-2.3'], refs: ['Chartability', 'Munzner ch. 11'],
          pic: 'The picture is switched off. Move by arrow keys through axis, series and point, with each stop read out as text, and find the peak. Then design the order of stops so that the next person needs half the key presses.' },
        { num: '12.8', kind: 'Method', name: 'Hearing a data line: sonification', deps: ['music-1.5', 'dviz-7.1'], refs: ['Hermann et al. 2011'],
          pic: 'Map values to pitch, loudness or beat and match tunes to curves, with the sound also shown as marks. Choose which way is “up”: does a falling temperature sound low? Mix two series and find when the ear loses one.' },
        { num: '12.9', kind: 'Method', name: 'Charts for fingers: tactile graphics', deps: ['dviz-12.5', 'dviz-3.12'], refs: ['BANA 2010'],
          pic: 'Explore a chart through a fingertip-sized window. Thin lines and tight gaps blur into one. Simplify, thicken, space out and add braille-sized labels until the shape can be followed, and note which data you had to leave out.' },
        { num: '12.10', kind: 'Model', name: 'Four ways a visualization can fail', deps: ['dviz-1.3', 'dviz-2.1'], refs: ['Munzner ch. 4'],
          pic: 'Diagnose broken projects at four nested levels: wrong problem, wrong data and task, wrong picture, slow program. Pick a test for each; a speed test cannot save a chart that answers a question nobody asked. The levels are from Tamara Munzner’s model of 2009.' },
        { num: '12.11', kind: 'Method', name: 'Test the chart on people', deps: ['dviz-12.10', 'dviz-2.11', 'stat-6.17'], refs: ['Munzner ch. 4'],
          pic: 'Two designs, one question, invented readers with mixed experience. Choose the number of people, the task and the measure, run the test and decide. Run it again to see a lucky winner fall, then plan who must be in the room besides students.' },
      ],
    },
  ],
};
