// Syllabus — International Relations and Peace (curated course; see collection.js for references)
//
// Sources consulted (research pass, Dec 2026):
//   Textbooks (contents read)
//   - Baylis, Smith & Owens (eds.), The Globalization of World Politics, 9e (OUP 2023), 33 chapters:
//     table of contents from the Swiss library scan https://urn.ub.unibe.ch/urn:ch:slsp:9780192898142:ihv:pdf
//     (“Baylis ch. n” below uses these numbers).
//   - McGlinchey (ed.), International Relations (E-International Relations 2017, open access), 18 chapters:
//     https://www.e-ir.org/p/international-relations (“E-IR ch. n”).
//   - Frieden, Lake & Schultz, World Politics (Norton): only the publisher’s framing (interests, interactions,
//     institutions) was seen, https://wwnorton.co.uk/books/9780393114881-world-politics ; its chapter list was not
//     retrieved, so no lesson cites a chapter of it.
//   Handbooks
//   - Carlsnaes, Risse & Simmons (eds.), Handbook of International Relations, 2e (SAGE), 33 chapters:
//     https://in.sagepub.com/en-in/sas/handbook-of-international-relations/book234093 (cited by chapter author).
//   - Richmond & Visoka (eds.), The Oxford Handbook of Peacebuilding, Statebuilding, and Peace Formation (2021):
//     only library descriptions seen, https://libcat.library.tamu.edu/Record/in00004447027/Description
//   Courses
//   - MIT 17.41 Introduction to International Relations (Nielsen, Spring 2023), session list:
//     https://ocw.mit.edu/courses/17-41-introduction-to-international-relations-spring-2023/pages/calendar/
//   - MIT 17.42 Causes and Prevention of War (Van Evera, Spring 2018), session list:
//     https://ocw.mit.edu/courses/17-42-causes-and-prevention-of-war-spring-2018/pages/calendar/
//   - JNU New Delhi IA 420 Perspectives on Global International Relations (Winter 2026):
//     https://www.jnu.ac.in/sites/default/files/cipod/IA420.pdf
//   - Leiden University College, Introduction to Peace and Conflict Studies (catalogue description):
//     https://studiegids.universiteitleiden.nl/courses/130222/introduction-to-peace-and-conflict-studies
//   Second reader (Dec 2026), used to look for holes:
//   - Barash & Webel, Peace and Conflict Studies, 5e (SAGE 2021), 26 chapters, contents note of the British Library:
//     https://eld.bl.uk/catalog/020274028 (“Barash & Webel ch. n”) → peace movements, disarmament.
//   - University of Georgia INTL 3200 (Gallagher, Spring 2026), 28 classes:
//     https://spia.uga.edu/wp-content/uploads/2025/10/INTL-3200-Gallagher-Spring-2026-Syllabus.pdf
//     → gender, non-traditional threats, global business.
//   - Higher School of Economics, introductory course programme (2018), first weeks:
//     https://www.hse.ru/data/2018/09/05/1150097262/program-2162410393-OsGWUqMr34.pdf
//   Open data and texts the lessons can use (addresses checked)
//   - Correlates of War (wars, disputes, alliances, contiguity, capabilities): https://correlatesofwar.org/data-sets/
//   - UCDP (armed conflict, battle deaths, terminations, CC BY 4.0): https://ucdp.uu.se/downloads/
//   - PA-X Peace Agreements Database: https://www.peaceagreements.org/downloads
//   - Global Sanctions Data Base: https://www.globalsanctionsdatabase.com/
//   - UNHCR population API: https://api.unhcr.org/ ; World Bank API: https://api.worldbank.org/
//   - UN General Assembly votes (Voeten): https://dataverse.harvard.edu/dataverse/Voeten
//   - Avalon Project (Westphalia 1648, Covenant of the League, UN Charter): https://avalon.law.yale.edu
//   - Willy–Nicky telegrams 1914: https://wwi.lib.byu.edu/index.php/The_Willy-Nicky_Telegrams
//   - Kant, Perpetual Peace, in English: https://www.gutenberg.org/ebooks/50922
//   - Two Row Wampum debate, Onondaga Nation: https://www.onondaganation.org/history/2012/an-analysis-of-the-1613-tawagonshi-treaty/4/
//   - Haudenosaunee Confederacy, its own account: https://haudenosauneeconfederacy.com/who-we-are/ ; Onondaga Nation,
//     government: https://www.onondaganation.org/government/ (found by search; numbers of chiefs differ by source)
//   - UCDP External Support Dataset 1975–2017, codebook: https://ucdp.uu.se/downloads/extsup/ESD/ucdp-esd-181.pdf
//   - Nevada–Semipalatinsk movement: https://wilsoncenter.org/blog-post/nevada-semipalatinsk-movement-and-international-citizens-congress-nuclear-test-ban
//     (closure date 29 August 1991 in most sources, 19 August in one)
//   - Marine Regions, 200-mile zones (open licence; includes internal waters): https://marineregions.org/sources.php
//   - The Tell-el-Amarna Letters, transl. H. Winckler, 1896 (superseded readings: compare Knudtzon or Moran when writing)
//   - Racial equality proposal 1919: 11 of 17 votes in later accounts; check the commission’s minutes when writing.
//   All papers were checked against Crossref records (Dec 2026).
//
// Already owned elsewhere, so only cited in deps: the bargaining range of war (polsci-10.6), Chicken and the Cuban
// crisis (polsci-10.1), arms race as a dilemma and Richardson’s equations (polsci-10.2, 10.3), power indices
// (polsci-7), repeated games and bargaining (game), comparative advantage, tariffs and Stolper–Samuelson (micro),
// exchange rates and the trilemma (macro), migration laws (demo, geog), long-run violence (bighist-9.8), carbon
// budgets (climate), tragedy of the commons and Ostrom (micro, soc).
// Left out on purpose:
//   - weapons, tactics, targeting, evasion of sanctions or borders: deterrence and arms control are theory only;
//   - courts, the laws of war, trials and rights as legal doctrine: handed to Law and Legal Reasoning (law), with
//     treaty reservations, Waitangi and the drawing of maritime zones, which its chapter 12 already plans;
//   - whether aid brings growth (econh) and the terms of the Indus treaty (hydro), planned there; the border effect
//     in trade (economics rather than politics);
//   - growth, dependency, colonial extraction: Economic History and Development (econh);
//   - just war, cosmopolitan duty, open borders as moral argument: Ethics and Political Thought (ethics);
//   - narrative history of the world wars and the Cold War: Historical Method and World History (hist); here they
//     serve only as cases to test an idea;
//   - propaganda and news (media), global health in detail (epi, mbio), poststructural theory as a school: its
//     useful tools (who speaks, who is missing) are used inside the lessons;
//   - today’s wars as they unfold: cases are dated and mostly closed, because open cases change under the reader.
export default {
  collection: 'intl',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Who acts in world politics?',
      summary: String.raw`The map shows some two hundred coloured shapes, but not every shape is a state and not every actor is on the map. This chapter asks what makes a state, what sovereignty covers, and what follows from having no government above governments. It also sets up the working tools: levels of explanation, ways to measure power, and rival theories that make different predictions. The last lessons ask whose experience those theories were built on.`,
      items: [
        { num: '1.1', kind: 'Definition', name: 'Statehood: the Montevideo criteria', deps: [], refs: ['E-IR ch. 5', 'Handbook: Biersteker'],
          pic: 'Apply the four tests of the 1933 Montevideo Convention to dated files on Palestine, Kosovo, Somaliland, Taiwan, Tuvalu and the Holy See. Tighten or relax one test and see which cases move, and which familiar members of the UN would fail too.' },
        { num: '1.2', kind: 'Concept', name: 'Recognition: does it make a state or note one? (contested)', deps: ['intl-1.1'], refs: ['E-IR ch. 5'],
          pic: 'Switch between the declaratory and the constitutive view while recognitions arrive one by one for Bangladesh (1971–74) and Biafra (1967–70). Decide on which day each rule would have called them states, and find where the two rules disagree.' },
        { num: '1.3', kind: 'Concept', name: 'Sovereignty and its several meanings', deps: ['intl-1.1'], refs: ['Handbook: Biersteker'],
          pic: 'Split sovereignty into legal standing, freedom from outside authority, control inside and control of the border. Score Bhutan, Cyprus, Puerto Rico, Greenland and a euro member on each part, and discover that one word hides four rankings.' },
        { num: '1.4', kind: 'Concept', name: 'Actors without territory', deps: ['intl-1.1'], refs: ['E-IR ch. 3', 'Baylis ch. 22'],
          pic: 'Take one decision, such as the 1997 ban on anti-personnel mines, and remove actors from the network one at a time: small states, the Red Cross movement, survivors’ groups, firms. Read the dated record and judge which removals break the story.' },
        { num: '1.5', kind: 'Method', name: 'Levels of analysis: person, state, system', deps: [], refs: ['MIT 17.41 session 2', 'Handbook: Levy'],
          pic: 'Sort twenty short explanations of the war of 1914 by whether they rest on a person, a state or the whole system. Then swap the leader or the constitution and mark which explanations would still predict war.' },
        { num: '1.6', kind: 'Method', name: 'Measuring national capability', deps: [], refs: ['Handbook: Baldwin'],
          pic: 'Reweight the six parts of the Correlates of War capability index (people, cities, soldiers, spending, steel, energy) for China, India, Britain and Brazil. See ranks flip, and judge which weights are out of date.' },
        { num: '1.7', kind: 'Concept', name: 'Power over what? Resources are not outcomes', deps: ['intl-1.6'], refs: ['Handbook: Baldwin'],
          pic: 'Predict the winner of dated disputes from the capability index alone: Vietnam, the Cod Wars, Swiss banking talks, Fiji at the climate summits. Then add stakes, place and issue, and measure how many of your misses are repaired.' },
        { num: '1.8', kind: 'Concept', name: 'Anarchy: no government above governments', deps: ['game-1.4'], refs: ['MIT 17.41 session 2', 'Baylis ch. 9'],
          pic: 'Run a marked toy world in which promises are kept only if someone can enforce them. Add a judge, a strong neighbour, a memory of past conduct or a shared custom, and compare how much order each one buys without a world government.' },
        { num: '1.9', kind: 'Method', name: 'Three theories, one case', deps: ['intl-1.8', 'intl-1.5'], refs: ['E-IR ch. 4', 'Baylis ch. 7, 9, 13'],
          pic: 'Before each card of a dated case is turned over (the end of the Cold War, the founding of Mercosur), choose what a realist, a liberal and a constructivist would expect next. The score shows where each theory was specific, vague or wrong.' },
        { num: '1.10', kind: 'Paper', name: 'Anarchy Is What States Make of It',
          paper: { authors: 'Alexander Wendt', year: 1992, title: 'Anarchy is what states make of it: the social construction of power politics', venue: 'International Organization 46 (2): 391–425', doi: '10.1017/S0020818300027764' },
          introduces: [], deps: ['intl-1.8', 'game-1.5'], refs: ['Baylis ch. 13'],
          pic: 'Play the paper’s first meeting of two strangers: choose gestures and readings of gestures over many rounds in a marked model. The same absence of a ruler ends in enmity, rivalry or friendship; find how early that path is set and whether it can be undone.' },
        { num: '1.11', kind: 'Paper', name: 'Why Is There No Non-Western International Relations Theory?',
          paper: { authors: 'Amitav Acharya and Barry Buzan', year: 2007, title: 'Why is there no non-Western international relations theory? An introduction', venue: 'International Relations of the Asia-Pacific 7 (3): 287–312', doi: '10.1093/irap/lcm012' },
          introduces: [], deps: ['intl-1.9'], refs: ['JNU IA 420', 'Baylis ch. 11'],
          pic: 'Audit a reading list: tag each text by where its author worked and which cases it uses, then weigh the paper’s explanations for the gap against the tags. Change what counts as “theory” and see how many Asian, African and Latin American works enter.' },
        { num: '1.12', kind: 'Concept', name: 'Gender in world politics: who is left out?', deps: ['intl-1.5', 'intl-1.9'], refs: ['Baylis ch. 10, 17', 'Handbook: Sjoberg & Tickner'],
          pic: 'Rewrite a short account of a military base or an export zone three times: from the ministry, from a soldier, and from the women and men who cook, sew, clean and wait at home. Mark who becomes an actor in each version, then test which “general” claims about states quietly described only some people.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Systems of states across the world',
      summary: String.raw`States with equal rank and sharp borders are only one way to arrange the world. Great kings once called each other brother, Southeast Asian courts let their power fade with distance, and the Haudenosaunee nations kept a league under shared law. Here you compare such orders from their own texts, and test the common story that the modern system began in 1648. The chapter ends with the borders and new states that came out of empire, and with what those states asked for.`,
      items: [
        { num: '2.1', kind: 'Concept', name: 'What makes a system of states?', deps: ['intl-1.8'], refs: ['Baylis ch. 3', 'E-IR ch. 1'],
          pic: 'Place Maya cities, the Yoruba kingdoms, Greek poleis, Kievan Rus and the Hanse on two scales: how much they mattered to each other, and how many rules they shared. Decide where a mere crowd of polities becomes a system, then a society.' },
        { num: '2.2', kind: 'Event', name: 'The Amarna letters: a club of great kings', deps: ['intl-2.1'], refs: ['Baylis ch. 3'],
          pic: 'Code letters between Egypt, Babylonia, Mittani and Hatti in Winckler’s public-domain translation of 1896, corrected by newer notes: who writes “brother”, who writes “servant”, who asks for gold. Build the ranking from the greetings alone, then check it against the gifts.' },
        { num: '2.3', kind: 'Model', name: 'When balancing fails: Qin and the Warring States', deps: ['intl-2.1', 'game-8.1'], refs: ['Baylis ch. 3'],
          pic: 'Play seven rival states in a marked model of 356–221 BCE. Each may join a league against the strongest, take its bribe or grab a neighbour. Change trust, distance and the gains of conquest to find when the league holds and when one state takes all.' },
        { num: '2.4', kind: 'Model', name: 'Kauṭilya’s circle of kings', deps: ['intl-2.1', 'soc-2.12'], refs: ['JNU IA 420'],
          pic: 'Use the rule in Shamasastry’s public-domain translation of the Arthaśāstra: your neighbour is a rival, and your neighbour’s neighbour is a friend. Lay kingdoms on a map, read off the predicted ties, then add rivers, mountains or a strong middle king and see the ring break.' },
        { num: '2.5', kind: 'Model', name: 'Mandala polities: power that fades with distance', deps: ['intl-1.3', 'geog-8.5'], refs: ['JNU IA 420'],
          pic: 'Set the strength of courts such as Ayutthaya, Angkor and Majapahit and let their pull fall with travel time. Towns may owe tribute to two courts or none. Then force a single sharp line onto the map and count the ties it erases.' },
        { num: '2.6', kind: 'Hypothesis', name: 'A Chinese “tribute system”? (contested)', deps: ['intl-2.1'], refs: ['Baylis ch. 3', 'JNU IA 420'],
          pic: 'Compare how Joseon Korea, Đại Việt, Ryukyu, Japan and the Mongols dealt with Ming and Qing courts: missions, titles, trade, war. Tick the features each relation really had, and judge whether one system fits, or several customs under one later name.' },
        { num: '2.7', kind: 'Concept', name: 'The Haudenosaunee Confederacy: a league for peace', deps: ['intl-2.1'], refs: ['Baylis ch. 11'],
          pic: 'Take an issue through the Grand Council as Haudenosaunee sources describe it: elder brothers, younger brothers, then the firekeepers. Withhold consent at any step and see it return. Then weigh the Two Row agreement twice, by oral tradition and by the disputed 1613 paper, without making one kind of record the judge of the other.' },
        { num: '2.8', kind: 'Paper', name: 'Sovereignty and the Westphalian Myth',
          paper: { authors: 'Andreas Osiander', year: 2001, title: 'Sovereignty, International Relations, and the Westphalian Myth', venue: 'International Organization 55 (2): 251–287', doi: '10.1162/00208180151140577' },
          introduces: [], deps: ['intl-1.3', 'intl-2.1'], refs: ['Baylis ch. 3'],
          pic: 'Search the 1648 treaty text at the Avalon Project for sovereign equality and non-intervention. Tag what its clauses do settle: land, worship, amnesty, the Empire’s estates. Then mark each sentence of a textbook summary as supported, stretched or absent.' },
        { num: '2.9', kind: 'Paper', name: 'The Long-Run Effects of the Scramble for Africa',
          paper: { authors: 'Stelios Michalopoulos and Elias Papaioannou', year: 2016, title: 'The Long-Run Effects of the Scramble for Africa', venue: 'American Economic Review 106 (7): 1802–1848', doi: '10.1257/aer.20131311' },
          introduces: [], deps: ['stat-13.11', 'causal-2.4', 'geog-7.6'], refs: ['Baylis ch. 11'],
          pic: 'Shift the partition lines at random over a map of homelands and count how many are cut, then compare with the real lines. Test whether divided groups saw more conflict, and question the 1959 homeland map on which the result rests.' },
        { num: '2.10', kind: 'Principle', name: 'Uti possidetis: keep the lines you inherit', deps: ['intl-1.1'], refs: ['E-IR ch. 5'],
          pic: 'Redraw borders for an invented new continent by one rule at a time: old provincial line, language, river, vote. Count minorities and open claims after each. Compare with the choices of Spanish America after 1810 and of the African heads of state in Cairo in 1964.' },
        { num: '2.11', kind: 'Event', name: 'The racial equality proposal, 1919', deps: ['intl-1.3'], refs: ['Baylis ch. 18', 'MIT 17.41 session 3'],
          pic: 'Sit on the League of Nations Commission in Paris as Japan proposes a clause on equal treatment. Predict each delegation’s position from its empire, migration laws and neighbours, then open the record: a majority voted yes, and the chairman, Woodrow Wilson, ruled that the clause needed unanimity. Compare that ruling with others he made.' },
        { num: '2.12', kind: 'Phenomenon', name: 'Decolonisation: how 51 UN members became 193', deps: ['intl-2.10'], refs: ['Baylis ch. 4, 31'], pic: 'Step through dated UN admissions from 1945 and predict which empire’s lands come next. Sort each path to statehood as negotiated, fought for, voted on or blocked, separate former colonies from states that broke up after 1990, and see why Western Sahara, Bougainville and New Caledonia took other roads.' },
        { num: '2.13', kind: 'Event', name: 'Bandung 1955: rules proposed by new states', deps: ['intl-2.12'], refs: ['Baylis ch. 11'],
          pic: 'Set the ten principles of the Bandung communiqué beside the UN Charter and the Panchsheel of 1954. Match clauses, find what is new, and place the 29 governments by their alliances to see how much agreement the text had to bridge.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'War: patterns and explanations',
      summary: String.raw`Before asking why wars happen, someone has to count them, and every counting rule leaves some dead out. Wars vary enormously in size and arrive at uneven times, which makes trends hard to prove. The chapter then puts the best-known explanations to the test: neighbours, shifting power, the number of great powers, democracy and trade. It ends with the hardest check, which is to forecast conflict better than a simple guess.`,
      items: [
        { num: '3.1', kind: 'Method', name: 'What counts as a war?', deps: ['epi-2.9'], refs: ['Handbook: Levy', 'MIT 17.41 session 8'],
          pic: 'Code short dated cases with two real rulebooks: 25 battle deaths a year (Uppsala) or 1,000 (Correlates of War). Move the threshold, add famine and massacre, and see how many wars the world had, and whose deaths each rule leaves uncounted.' },
        { num: '3.2', kind: 'Paper', name: 'Variation of the Frequency of Fatal Quarrels with Magnitude',
          paper: { authors: 'Lewis F. Richardson', year: 1948, title: 'Variation of the Frequency of Fatal Quarrels with Magnitude', venue: 'Journal of the American Statistical Association 43 (244): 523–546', doi: '10.1080/01621459.1948.10483278' },
          introduces: ['intl-3.3'], deps: ['intl-3.1', 'soc-4.7'], refs: ['Handbook: Levy'],
          pic: 'Bin quarrels by powers of ten in deaths, as Richardson did, from single murders to world wars. Choose the bin width, draw the line across the gap in the middle, and ask what the tail lets you say about a war larger than any seen.' },
        { num: '3.3', kind: 'Phenomenon', name: 'War sizes have a heavy tail', deps: ['intl-3.1', 'soc-4.8'], refs: ['Handbook: Levy'],
          pic: 'Draw samples of wars from the open Correlates of War list and track the average number of battle deaths. One rare war moves everything; remove it, or add it twice, and learn why “the average war” is a poor guide.' },
        { num: '3.4', kind: 'Phenomenon', name: 'Do wars start at random moments?', deps: ['intl-3.1', 'stoch-9.3'], refs: ['Handbook: Levy'],
          pic: 'Guess which of three timelines shows real war onsets and which two are chance. Then test the count of onsets per year against a Poisson law, and search for clusters without fooling yourself.' },
        { num: '3.5', kind: 'Paper', name: 'Trends and Fluctuations in Interstate Wars',
          paper: { authors: 'Aaron Clauset', year: 2018, title: 'Trends and fluctuations in the severity of interstate wars', venue: 'Science Advances 4 (2): eaao3580', doi: '10.1126/sciadv.aao3580' },
          introduces: [], deps: ['intl-3.3', 'intl-3.4', 'bighist-9.8'], refs: ['Handbook: Levy'],
          pic: 'Extend the peace after 1945 year by year against simulated histories in which nothing has changed. Set how sure you want to be, and find how long a quiet period must last before it is evidence of a trend.' },
        { num: '3.6', kind: 'Phenomenon', name: 'Neighbours fight more', deps: ['intl-3.1', 'geog-8.5'], refs: ['Handbook: Levy'],
          pic: 'Compare dispute rates for pairs of states that touch and pairs that do not, using open contiguity data. Then divide by trade, contact and quarrels over land, and decide whether closeness causes war or only makes it possible.' },
        { num: '3.7', kind: 'Hypothesis', name: 'Power transition and the “Thucydides trap” (contested)', deps: ['intl-1.6', 'polsci-10.6'], refs: ['MIT 17.42 session 24'],
          pic: 'Compare translations of the one sentence in Thucydides on which the trap rests. Then build your own list of rising and ruling powers: change the rule for “rival”, or add peaceful cases left out, and see the share that ended in war move.' },
        { num: '3.8', kind: 'Hypothesis', name: 'One pole, two or many: which is safer? (contested)', deps: ['intl-1.6', 'intl-2.3'], refs: ['MIT 17.42 sessions 8–9', 'Handbook: Lake'],
          pic: 'Run a marked model with two, three, five and eight great powers and compare how often war comes and how large it grows. Then label real periods by polarity yourself, and see how few independent cases history offers.' },
        { num: '3.9', kind: 'Hypothesis', name: 'The democratic peace (cause contested)', deps: ['intl-3.1', 'epi-4.6'], refs: ['MIT 17.41 session 10', 'Baylis ch. 7'],
          pic: 'Build the table of democratic and other pairs from open regime and war data. Move the cut-off for “democracy”, then compare only pairs with similar wealth, alliance and distance. Watch what survives, and what the pattern cannot tell you about colonial wars.' },
        { num: '3.10', kind: 'Paper', name: 'Liberalism and World Politics',
          paper: { authors: 'Michael W. Doyle', year: 1986, title: 'Liberalism and World Politics', venue: 'American Political Science Review 80 (4): 1151–1169', doi: '10.2307/1960861' },
          introduces: [], deps: ['intl-3.9'], refs: ['Baylis ch. 7'],
          pic: 'Match Kant’s three articles in the public-domain Perpetual Peace to Doyle’s readings of Schumpeter, Machiavelli and Kant. For each dated case, choose which of the three liberal pictures predicts peace, empire or prudence, and see where only one fits.' },
        { num: '3.11', kind: 'Hypothesis', name: 'Does trade keep the peace? (contested)', deps: ['intl-3.6', 'geog-9.6', 'micro-1.9'], refs: ['MIT 17.42 sessions 8–9'],
          pic: 'Raise trade between two model states and see war grow dearer while exposure to pressure grows too. Then line up real trade and dispute series for one pair and test both directions: peace feeding trade, and trade feeding peace.' },
        { num: '3.12', kind: 'Method', name: 'Forecasting conflict against a dull rival', deps: ['intl-3.1', 'psych-2.6', 'epi-7.4'], refs: ['Handbook: Levy'],
          pic: 'Forecast which countries will see armed conflict next year from features you choose, then race the rule “same as last year”. Score both on hidden years of Uppsala data, and find that calm places falling into war are the hard part.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Bargaining, crises and misjudgement',
      summary: String.raw`Fighting is costly, so there is nearly always a deal that both sides would prefer. The puzzle is why they miss it. Reasons include secrets, promises that cannot be kept, threats that look empty, and minds and offices that misread the other side. You meet them first as small models and then in dated files, above all the telegrams of July 1914.`,
      items: [
        { num: '4.1', kind: 'Model', name: 'The risk–return trade-off under secrecy', deps: ['polsci-10.6', 'game-9.1'], refs: ['MIT 17.41 session 8'],
          pic: 'Make a demand on a rival whose resolve you cannot see. Ask for more and you gain more if accepted, but fight more often. Find your best demand, then let the rival tell you its resolve and see why you should not simply believe it.' },
        { num: '4.2', kind: 'Model', name: 'Commitment problems and preventive war', deps: ['polsci-10.6', 'game-4.4'], refs: ['MIT 17.41 session 8'],
          pic: 'Let one side grow stronger year by year. Any deal it signs today will be worth reopening tomorrow. Tune the speed of the shift and the cost of war to find where fear of the future sinks a deal, then repair it with a guarantor or a slower shift.' },
        { num: '4.3', kind: 'Paper', name: 'Rationalist Explanations for War',
          paper: { authors: 'James D. Fearon', year: 1995, title: 'Rationalist explanations for war', venue: 'International Organization 49 (3): 379–414', doi: '10.1017/S0020818300033324' },
          introduces: ['polsci-10.6', 'intl-4.2'], deps: ['intl-4.1', 'intl-4.2'], refs: ['MIT 17.41 session 8'],
          pic: 'Take popular reasons for a war (greed, hatred, a sure win, anarchy) and drop each into the paper’s model. Most leave the bargaining range open; find the few changes that close it, and state what the model has to assume about leaders.' },
        { num: '4.4', kind: 'Concept', name: 'Is anything truly indivisible?', deps: ['polsci-10.6', 'game-7.9'], refs: ['Handbook: Odell'],
          pic: 'Try to share a thing that both sides want whole. Swap turns, as France and Spain do on Pheasant Island every six months, share rule as in Andorra, trade side payments or split functions. Then add a sacred meaning and see which tools the parties would refuse.' },
        { num: '4.5', kind: 'Model', name: 'Costly signals: tied hands and sunk costs', deps: ['intl-4.1', 'game-9.6'], refs: ['Handbook: Odell'],
          pic: 'Send a warning that a bluffer would not send. Choose between paying now, which is lost either way, and a promise that hurts only if you back down. Watch the listener’s belief move, and find the price at which the signal separates bluff from resolve.' },
        { num: '4.6', kind: 'Hypothesis', name: 'Audience costs (contested)', deps: ['intl-4.5'], refs: ['Handbook: Schultz'],
          pic: 'Vote as a citizen on invented leaders who stay out, or threaten and then back down, with the wording assigned at random. Collect the gap in approval, then ask why such gaps are easy to find in surveys and hard to find in archives.' },
        { num: '4.7', kind: 'Paper', name: 'Hypotheses on Misperception',
          paper: { authors: 'Robert Jervis', year: 1968, title: 'Hypotheses on Misperception', venue: 'World Politics 20 (3): 454–479', doi: '10.2307/2009777' },
          introduces: [], deps: ['behav-3.13', 'behav-3.5'], refs: ['MIT 17.42 sessions 4–7', 'Handbook: Stein'],
          pic: 'Receive an ambiguous message as a minister who expects peace, and again as one who expects attack. Compare your two readings, then match them to Jervis’s hypotheses, such as fitting news to belief and seeing the other side as more united than it is.' },
        { num: '4.8', kind: 'Event', name: 'July 1914 through the telegrams', deps: ['intl-4.7', 'intl-1.5'], refs: ['MIT 17.42 sessions 12–14'],
          pic: 'Open dated messages between Vienna, Belgrade, Saint Petersburg, Berlin, Paris and London, including the “Willy–Nicky” telegrams, only when each capital received them. At every date, mark what was still open, then judge rival accounts of who closed it.' },
        { num: '4.9', kind: 'Paper', name: 'Conceptual Models and the Cuban Missile Crisis',
          paper: { authors: 'Graham T. Allison', year: 1969, title: 'Conceptual Models and the Cuban Missile Crisis', venue: 'American Political Science Review 63 (3): 689–718', doi: '10.2307/1954423' },
          introduces: [], deps: ['polsci-10.1', 'intl-1.5'], refs: ['Handbook: Carlsnaes', 'MIT 17.41 session 11'],
          pic: 'Explain the same thirteen days with three lenses: one mind, many routines, or officials who bargain. Drag released documents to the lens they support, add Cuban and Soviet papers to the American ones, and see which puzzles only one lens can solve.' },
        { num: '4.10', kind: 'Invention', name: 'The hotline: buying time to think', deps: ['intl-4.7', 'tech-9.4'], refs: ['MIT 17.42 session 19'],
          pic: 'Pass messages between two leaders in a marked model with delays, garbled words and hasty advisers. Compare the hours that cables took in October 1962 with the direct link agreed in June 1963, and find when speed calms a crisis and when it hurries one.' },
        { num: '4.11', kind: 'Model', name: 'How wars end: fighting as learning', deps: ['intl-4.1', 'intl-4.2', 'phil-6.2'], refs: ['MIT 17.41 session 8', 'Handbook: Levy'],
          pic: 'Let two sides update their hopes after each battle and offer terms. Beliefs draw together and a deal appears. Then give one leader a personal reason to gamble on, or make promises weak, and see the war outlast the uncertainty that began it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Security, alliances and deterrence',
      summary: String.raw`What one state does to feel safe can frighten its neighbour, and both may end up less safe. This chapter studies that trap and the ways out: alliances, credible threats, tacit limits, inspection and shared taboos. It also asks why some states sought the bomb and others gave it up, and whether a safe state means safe people. Deterrence appears here only as a theory about beliefs and promises. Its weak points are part of the lesson.`,
      items: [
        { num: '5.1', kind: 'Concept', name: 'The security dilemma', deps: ['intl-1.8', 'polsci-10.2'], refs: ['Baylis ch. 9, 15'],
          pic: 'Buy protection for a state whose aims are peaceful but unknown to its neighbour. Watch the neighbour respond and your own safety fall. Then make your means clearly defensive, or open your books, and find how much each step breaks the circle.' },
        { num: '5.2', kind: 'Paper', name: 'Cooperation under the Security Dilemma',
          paper: { authors: 'Robert Jervis', year: 1978, title: 'Cooperation under the Security Dilemma', venue: 'World Politics 30 (2): 167–214', doi: '10.2307/2009958' },
          introduces: [], deps: ['intl-5.1', 'game-1.5'], refs: ['MIT 17.42 sessions 2–3'],
          pic: 'Turn two knobs: whether attack or defence is easier, and whether the two can be told apart. Visit all four corners of Jervis’s table, place dated cases in them, and find the corner where even friendly states must fear each other.' },
        { num: '5.3', kind: 'Concept', name: 'Spiral or deterrence: same facts, opposite advice', deps: ['intl-5.1', 'intl-4.7'], refs: ['MIT 17.42 sessions 4–7'],
          pic: 'Advise on a rival who has just armed. If it is afraid, firmness makes things worse; if it is greedy, softness does. Set how likely each is, weigh the cost of both errors, and look for a move that helps you learn which rival you face.' },
        { num: '5.4', kind: 'Concept', name: 'Balancing, bandwagoning and hedging', deps: ['intl-1.6', 'intl-2.3'], refs: ['Baylis ch. 9', 'Handbook: Lake'],
          pic: 'Choose for a small state between two large ones: join the weaker, join the stronger, or keep ties with both. Try the real positions of Vietnam, Singapore, Kenya and Finland at stated dates, and code their treaties, trade and votes to test the label.' },
        { num: '5.5', kind: 'Method', name: 'What do allies actually promise?', deps: ['intl-5.4', 'epi-2.9'], refs: ['Handbook: Müller'],
          pic: 'Code the operative clauses of real pacts: the Dual Alliance of 1879, Rio 1947, North Atlantic 1949, ANZUS 1951. Mark who must do what, when and after which consultation, and compare your coding with another reader’s and with popular belief.' },
        { num: '5.6', kind: 'Paper', name: 'An Economic Theory of Alliances',
          paper: { authors: 'Mancur Olson, Jr. and Richard Zeckhauser', year: 1966, title: 'An Economic Theory of Alliances', venue: 'Review of Economics and Statistics 48 (3): 266–279', doi: '10.2307/1927082' },
          introduces: [], deps: ['micro-12.8', 'soc-8.1', 'intl-5.4'], refs: ['Handbook: Müller'],
          pic: 'Let allies of unequal size choose how much to spend on a shared good, and see the largest carry more than its share. Re-run the paper’s rank test on open spending data for a later year, then add private benefits and see the pattern weaken.' },
        { num: '5.7', kind: 'Model', name: 'Abandoned or entrapped: the ally’s two fears', deps: ['intl-5.4', 'intl-4.2'], refs: ['Handbook: Müller'],
          pic: 'Tighten or loosen a promise to an ally. A vague one invites abandonment; a firm one lets the ally take risks in your name. Search for wording that calms both fears, then test it on a bold ally and a timid one.' },
        { num: '5.8', kind: 'Model', name: 'Deterrence as a theory of belief', deps: ['intl-4.5', 'game-4.4', 'micro-13.2'], refs: ['MIT 17.41 sessions 21–23', 'Baylis ch. 30'],
          pic: 'Set what a challenger hopes to gain, what it would lose, and how far it believes the threat. A larger threat can deter less if it is less believable. Add the value of leaving things as they are, and see why a promise not to attack is part of every threat.' },
        { num: '5.9', kind: 'Concept', name: 'Tacit limits and focal points', deps: ['game-1.5', 'intl-5.8'], refs: ['Handbook: Odell'],
          pic: 'Split a map or a sum of money with a silent partner and compare your guess with other readers’, in the spirit of Thomas Schelling’s puzzles of the 1950s. Obvious places win. Then move the river or round the number, and see how a limit can hold in a conflict without a word being signed.' },
        { num: '5.10', kind: 'Model', name: 'Trust, but verify: the inspection game', deps: ['game-2.2', 'intl-5.1'], refs: ['Handbook: Müller'],
          pic: 'Choose how often to inspect a treaty partner while the partner chooses how often to cheat. Find the balance, then improve the detection rate, raise the penalty or add false alarms, and see which one makes a treaty worth signing.' },
        { num: '5.11', kind: 'Paper', name: 'The Nuclear Taboo',
          paper: { authors: 'Nina Tannenwald', year: 1999, title: 'The Nuclear Taboo: The United States and the Normative Basis of Nuclear Non-Use', venue: 'International Organization 53 (3): 433–468', doi: '10.1162/002081899550959' },
          introduces: [], deps: ['intl-5.8', 'intl-1.9'], refs: ['MIT 17.41 sessions 21–23', 'Baylis ch. 30'],
          pic: 'Read short dated passages from released records and code each reason given for not using the bomb: fear of reply, no use, public horror, wrongness. Compare the mix across the paper’s four cases, then hear the view of hibakusha and of test-site communities.' },
        { num: '5.12', kind: 'Paper', name: 'Why Do States Build Nuclear Weapons?',
          paper: { authors: 'Scott D. Sagan', year: 1997, title: 'Why Do States Build Nuclear Weapons? Three Models in Search of a Bomb', venue: 'International Security 21 (3): 54–86', doi: '10.1162/isec.21.3.54' },
          introduces: [], deps: ['intl-5.8', 'intl-1.9', 'intl-5.11'], refs: ['Baylis ch. 30', 'MIT 17.41 sessions 21–23'],
          pic: 'Explain why some governments sought the bomb and others gave it up: threat from outside, interests at home, or standing in the world. Test the three models on dated political decisions in India, France, South Africa and Ukraine, and see how each model gives different advice for prevention. Only choices and reasons appear, no technology.' },
        { num: '5.13', kind: 'Concept', name: 'Human security: safety for whom, from what?', deps: ['intl-1.3', 'intl-5.1'], refs: ['Baylis ch. 15', 'Handbook: Müller'],
          pic: 'Spend one safety budget twice: first to protect a state, then to protect the people in it. Use open mortality data to compare war, homicide, disease and road deaths in countries you pick. Then add worries from the 1994 UN human development report one by one, and judge when the word covers so much that it no longer guides a choice.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Diplomacy and treaties',
      summary: String.raw`Envoys were protected long before there was a law to say so, and a peace between Egypt and Hatti survives in two versions. This chapter follows an agreement from the first contact to the final wording, and asks what happens when texts in two languages do not agree. It also looks at the grand bargain over nuclear weapons, at the audience at home, at treaties made under duress, and at whether signing changes what states do.`,
      items: [
        { num: '6.1', kind: 'Principle', name: 'The envoy must not be harmed', deps: [], refs: ['E-IR ch. 2'],
          pic: 'Play host to an unwelcome envoy: detain, expel, search or respect? Compare the rules in the Mahābhārata, Greek heralds, Mongol practice and the Vienna Convention of 1961, and trace what one breach costs your own envoys abroad.' },
        { num: '6.2', kind: 'Event', name: 'One peace, two versions: Egypt and Hatti, c. 1259 BCE', deps: ['intl-2.2'], refs: ['E-IR ch. 2'],
          pic: 'Lay two older, free translations side by side, one from the Egyptian text and one from the Akkadian. Match the clauses on peace, succession and fugitives, find who is said to have asked for peace, and decide what both kings needed their own people to read.' },
        { num: '6.3', kind: 'Method', name: 'From signature to entry into force', deps: ['intl-1.1'], refs: ['E-IR ch. 5', 'Handbook: Simmons'],
          pic: 'Take a treaty through adoption, signature, ratification and entry into force. Set the threshold by number or by share of emissions, tonnage or trade, and replay real dates from the UN Treaty Collection to see which rule delays, and which lets a few states block.' },
        { num: '6.4', kind: 'Event', name: 'The non-proliferation bargain of 1968', deps: ['intl-6.3', 'intl-5.10', 'intl-1.3'], refs: ['Baylis ch. 30', 'Barash & Webel ch. 13'],
          pic: 'Rebuild the bargain in the 1968 treaty from its articles: who promises not to seek the bomb, who promises peaceful technology, who promises to negotiate disarmament. Remove one promise and see which states would still sign. Then score each promise with dated evidence, and place India’s refusal, North Korea’s exit and the 2017 ban treaty beside it.' },
        { num: '6.5', kind: 'Event', name: 'One treaty, two texts: Wuchale, 1889', deps: ['intl-6.3', 'intl-1.3'], refs: ['Baylis ch. 11'],
          pic: 'Read glosses of Article 17 in Amharic and in Italian: may Ethiopia use Italy to deal with other powers, or must it? Choose a rule for which text governs and see who loses a foreign policy. Then follow the letters of Menelik II and Empress Taytu’s stand, the war that ended at Adwa in 1896, and the treaty that replaced this one.' },
        { num: '6.6', kind: 'Concept', name: 'Unequal treaties: reading the clauses', deps: ['intl-6.3', 'intl-1.3'], refs: ['Baylis ch. 3'],
          pic: 'Code nineteenth-century treaties with China, Japan, Siam, the Ottoman Empire and Zanzibar for one-sided duties: courts, tariffs, ports, most-favoured treatment. Build an index of unequalness and see which clauses fell first when each government pressed for revision.' },
        { num: '6.7', kind: 'Paper', name: 'The Logic of Two-Level Games',
          paper: { authors: 'Robert D. Putnam', year: 1988, title: 'Diplomacy and domestic politics: the logic of two-level games', venue: 'International Organization 42 (3): 427–460', doi: '10.1017/S0020818300027697' },
          introduces: [], deps: ['game-7.1', 'polsci-4.9'], refs: ['MIT 17.41 session 9', 'Handbook: Schultz'],
          pic: 'Negotiate abroad while a parliament at home must approve. Shrink your side’s set of acceptable deals and gain a better share, then shrink it too far and lose the deal. Try to tell a real constraint from a convenient one.' },
        { num: '6.8', kind: 'Principle', name: 'Issue linkage: the package deal', deps: ['polsci-10.7', 'game-7.1'], refs: ['Handbook: Odell'],
          pic: 'Bargain over fish, straits and seabed one at a time and get stuck; then trade across them, as at the Law of the Sea conference of 1973–82. Add one issue too many, or a party that cares about only one, and see the package fall apart.' },
        { num: '6.9', kind: 'Method', name: 'Square brackets: writing a text by consensus', deps: ['intl-6.8'], refs: ['Handbook: Odell'],
          pic: 'Clear the brackets from a short draft with ten delegations, each with words it cannot accept. Trade “shall” for “should”, move a clause, or leave a useful blur. Then see who is worn down when talks run late and small delegations must cover many rooms.' },
        { num: '6.10', kind: 'Method', name: 'Mediation: what can a third party add?', deps: ['intl-4.1', 'game-7.1', 'intl-4.2'], refs: ['Handbook: Odell'],
          pic: 'Mediate an invented dispute by carrying messages, by drafting terms, or by adding rewards and guarantees. Compare with dated cases: Algeria in 1981, the Vatican in the Beagle Channel, the African panel in Kenya in 2008. See when a mediator with a stake does better than a neutral one.' },
        { num: '6.11', kind: 'Paper', name: 'Is the Good News about Compliance Good News?',
          paper: { authors: 'George W. Downs, David M. Rocke and Peter N. Barsoom', year: 1996, title: 'Is the good news about compliance good news about cooperation?', venue: 'International Organization 50 (3): 379–406', doi: '10.1017/S0020818300033427' },
          introduces: [], deps: ['intl-6.3', 'epi-6.2'], refs: ['Handbook: Simmons', 'MIT 17.41 session 5'],
          pic: 'Write treaties that ask for more or less change and let states choose whether to join. Shallow treaties show near-perfect compliance and change nothing. Work out how to separate the pull of the treaty from the kind of state that signs it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Institutions, regions and norms',
      summary: String.raw`Organisations such as the United Nations cannot command, yet states keep building them. They help by sharing information, fixing routines and making some acts harder to defend. The chapter compares voting rules, regional styles from Jakarta to Addis Ababa, and the slow spread of ideas about right conduct. It also asks whether order needs one strong leader. Each claim of success is tested, including those that did not come true.`,
      items: [
        { num: '7.1', kind: 'Model', name: 'What institutions add to cooperation', deps: ['game-5.5', 'intl-1.8'], refs: ['Handbook: Martin & Simmons', 'MIT 17.41 sessions 5–6'],
          pic: 'Let many states meet in a repeated dilemma with noisy news. Add monitoring, regular meetings, a shared rulebook or a secretariat, one at a time and with a cost. Find which one rescues cooperation here, and when powerful members simply ignore it.' },
        { num: '7.2', kind: 'Hypothesis', name: 'Does order need a leader? Hegemonic stability (contested)', deps: ['intl-7.1', 'intl-1.6', 'micro-12.8'], refs: ['Handbook: Lake', 'Baylis ch. 5, 6'],
          pic: 'Let one large state pay for open markets, emergency loans and safe sea lanes while others ride free. Shrink the leader and see whether order falls, or whether rules and small groups carry on. Then test the story on the 1930s and the 1970s, and ask the countries under the leader whether they would call it a public good.' },
        { num: '7.3', kind: 'Model', name: 'Collective security: all against the aggressor', deps: ['intl-5.7', 'soc-1.8'], refs: ['Baylis ch. 21'],
          pic: 'Set how many states must act before others dare to join, and who depends on the aggressor. Then follow the League of Nations over Manchuria and Ethiopia, read Haile Selassie’s speech of 1936, and see which missing pledge broke the chain.' },
        { num: '7.4', kind: 'Concept', name: 'The UN Charter: who may do what?', deps: ['intl-1.3', 'intl-6.3'], refs: ['Baylis ch. 21', 'E-IR ch. 6'],
          pic: 'Send twelve invented problems to the right organ using the Charter’s own articles: a border clash, a budget, a colony, a legal quarrel. Hit the limits: Article 2(7), a veto, a missing mandate, no money.' },
        { num: '7.5', kind: 'Method', name: 'Redesigning the Security Council', deps: ['intl-7.4', 'polsci-7.3', 'polsci-7.6'], refs: ['Baylis ch. 21'],
          pic: 'Compute each member’s voting power under the present rules, then load real proposals: the Group of Four, the African Union’s Ezulwini Consensus, Uniting for Consensus. Compare power, regional balance and the risk of deadlock, and see who would have to agree.' },
        { num: '7.6', kind: 'Paper', name: 'State Preferences from United Nations Voting Data',
          paper: { authors: 'Michael A. Bailey, Anton Strezhnev and Erik Voeten', year: 2017, title: 'Estimating Dynamic State Preferences from United Nations Voting Data', venue: 'Journal of Conflict Resolution 61 (2): 430–456', doi: '10.1177/0022002715595700' },
          introduces: [], deps: ['polsci-4.1', 'stat-3.5', 'intl-7.4'], refs: ['Handbook: Schultz'],
          pic: 'Place states on a line from their General Assembly votes. Use simple agreement first, then hold repeated resolutions fixed as the paper does, and see which governments really moved and which only met a different agenda.' },
        { num: '7.7', kind: 'Method', name: 'Settling a dispute: from good offices to court', deps: ['intl-6.10', 'intl-7.4'], refs: ['E-IR ch. 5'],
          pic: 'Pick a route from Article 33 of the Charter for each dated case: Preah Vihear, the Burkina Faso–Mali frontier, the Bakassi peninsula, the Pedra Branca rock. Weigh speed, control and face, then see what the parties chose and whether the result held.' },
        { num: '7.8', kind: 'Hypothesis', name: 'Why do regions integrate? (contested)', deps: ['intl-7.1', 'macro-11.7'], refs: ['Handbook: Börzel', 'Baylis ch. 23'],
          pic: 'Replay European steps from the coal and steel plan to the euro under two rules: each step creates pressure for the next, or governments strike a bargain each time. Then try both on Mercosur, the East African Community and Brexit, and see where each fails.' },
        { num: '7.9', kind: 'Principle', name: 'The ASEAN way: consensus and restraint', deps: ['intl-7.1', 'intl-2.13'], refs: ['Baylis ch. 23', 'JNU IA 420'],
          pic: 'Run the same quarrel through a body that votes and one that waits for consensus and speaks quietly. Compare time, face-saving and unresolved issues, then check against ASEAN’s dated handling of Cambodia, East Timor and Myanmar.' },
        { num: '7.10', kind: 'Concept', name: 'The African Union and non-indifference', deps: ['intl-2.10', 'intl-1.3'], refs: ['Baylis ch. 23, 33'],
          pic: 'Compare the OAU Charter of 1963 with the AU Constitutive Act of 2000, article by article, and mark what replaced strict non-interference. Then judge dated cases of coups and mass violence under both texts and see when words became action.' },
        { num: '7.11', kind: 'Paper', name: 'International Norm Dynamics and Political Change',
          paper: { authors: 'Martha Finnemore and Kathryn Sikkink', year: 1998, title: 'International Norm Dynamics and Political Change', venue: 'International Organization 52 (4): 887–917', doi: '10.1162/002081898550789' },
          introduces: [], deps: ['soc-1.8', 'soc-8.7', 'intl-1.9'], refs: ['Handbook: Gilardi', 'E-IR ch. 7'],
          pic: 'Launch a new rule of conduct among states and look for the tipping point. Vary who moves first, then fit the curve to dated adoptions of women’s suffrage and the mine-ban treaty. Ask what a plain bandwagon would look like, and try a norm that dies.' },
        { num: '7.12', kind: 'Concept', name: 'Localising a norm', deps: ['intl-7.11', 'intl-7.9'], refs: ['JNU IA 420', 'Handbook: Gilardi'],
          pic: 'Carry an outside idea into a region with rules of its own. Graft it, trim it or press it unchanged, and see which version is taken up. Check with Amitav Acharya’s pair of cases: one security idea that took root in ASEAN and one that did not.' },
        { num: '7.13', kind: 'Paper', name: 'Human Rights: The Paradox of Empty Promises', paper: { authors: 'Emilie M. Hafner-Burton and Kiyoteru Tsutsui', year: 2005, title: 'Human Rights in a Globalizing World: The Paradox of Empty Promises', venue: 'American Journal of Sociology 110 (5): 1373–1411', doi: '10.1086/428442' }, introduces: [], deps: ['intl-6.11', 'epi-6.2', 'intl-7.11', 'law-12.13'], refs: ['Handbook: Schmitz & Sikkink', 'MIT 17.41 session 20'], pic: 'Compare repression scores before and after states join rights treaties. Then change the yardstick, because monitors have grown stricter, and add local courts and activists. See how one data set can show harm, nothing or slow help.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Conflict inside states',
      summary: String.raw`Most armed conflicts since 1945 have been fought mainly inside one country. The lessons compare the leading explanations: poverty, weak states, exclusion, harvest shocks and contested resources. They also show that many movements win without weapons, and that outside backers can keep a war alive. The last part asks why civil wars are so hard to settle, even when both sides are tired of them.`,
      items: [
        { num: '8.1', kind: 'Paper', name: 'Ethnicity, Insurgency, and Civil War',
          paper: { authors: 'James D. Fearon and David D. Laitin', year: 2003, title: 'Ethnicity, Insurgency, and Civil War', venue: 'American Political Science Review 97 (1): 75–90', doi: '10.1017/S0003055403000534' },
          introduces: [], deps: ['intl-3.1', 'epi-7.4', 'epi-4.6'], refs: ['Handbook: Walter', 'MIT 17.41 session 12'],
          pic: 'Add and remove predictors of civil war onset: income, population, terrain, new statehood, ethnic mix. See ethnic diversity fade once income is held fixed, then change the income measure or the war list and find out how firm that is.' },
        { num: '8.2', kind: 'Method', name: 'Measuring diversity: one index, many societies', deps: ['intl-8.1', 'ecol-8.1'], refs: ['Handbook: Cederman'],
          pic: 'Draw a society from groups of your choice and read its fractionalisation, its polarisation and who holds office. Redraw who counts as a group, as censuses in Lebanon, Rwanda and India have done or refused to do, and see the index change with no person moved.' },
        { num: '8.3', kind: 'Hypothesis', name: 'Exclusion and inequality between groups (contested)', deps: ['intl-8.2', 'geog-8.2'], refs: ['Handbook: Cederman'],
          pic: 'Compare gaps between persons with gaps between groups on the same map. Slide group wealth and exclusion from office, and see which one lines up with conflict in open Ethnic Power Relations data. Then question estimates of wealth that come from a gridded map, not from people.' },
        { num: '8.4', kind: 'Hypothesis', name: 'Bad harvests, climate and conflict (contested)', deps: ['causal-6.1', 'causal-6.4', 'intl-8.1'], refs: ['MIT 17.41 session 12'],
          pic: 'Use rainfall to separate the effect of a poor year on conflict from the effect of conflict on the economy. Break the method by letting rain wash out roads, or by adding later years when farming mattered less. Decide what may still be said about climate and war.' },
        { num: '8.5', kind: 'Concept', name: 'Resources, war money and certification', deps: ['intl-8.1'], refs: ['Handbook: Hönke & Lederer'],
          pic: 'Trace invented stones from pit to shop through a chain with weak spots, then place checks of the kind used by the Kimberley Process since 2003. See what paper can prove, what “conflict diamond” leaves out, and what a ban does to small miners.' },
        { num: '8.6', kind: 'Concept', name: 'Defining terrorism (contested)', deps: ['intl-3.1', 'epi-2.9'], refs: ['Baylis ch. 29', 'E-IR ch. 14'],
          pic: 'Build a definition from switches: who acts, who is harmed, for what aim, in war or peace. Apply it to short dated cases, including state violence and anti-colonial struggles, and compare with UN, African and Arab convention texts to see where agreement stops.' },
        { num: '8.7', kind: 'Paper', name: 'Why Civil Resistance Works',
          paper: { authors: 'Maria J. Stephan and Erica Chenoweth', year: 2008, title: 'Why Civil Resistance Works: The Strategic Logic of Nonviolent Conflict', venue: 'International Security 33 (1): 7–44', doi: '10.1162/isec.2008.33.1.7' },
          introduces: [], deps: ['epi-6.2', 'intl-3.1'], refs: ['Leiden Peace and Conflict Studies'],
          pic: 'Compare success rates of armed and unarmed campaigns in the paper’s table. Then recode borderline cases, count movements too small to be listed, and see how much of the gap remains. Last, test the popular “3.5 per cent rule” against Bahrain in 2011, and learn why it is a clue and not a law.' },
        { num: '8.8', kind: 'Phenomenon', name: 'Outside backers and proxy wars', deps: ['intl-8.1', 'intl-4.11', 'intl-5.7'], refs: ['Handbook: Walter', 'MIT 17.42 sessions 8–9'],
          pic: 'Add an outside backer to one side of a model civil war, then to both, and watch how long the fighting lasts and who may refuse a deal. Check the pattern in the open Uppsala data on external support (1975–2017), with Angola, El Salvador and Afghanistan as dated cases, and ask whether backers prolong wars or choose long ones.' },
        { num: '8.9', kind: 'Hypothesis', name: 'Ripe for talks? The hurting stalemate (contested)', deps: ['intl-4.11'], refs: ['Handbook: Walter'],
          pic: 'Mark on dated cost and front-line records of El Salvador, Mozambique and Sudan the moment you would call ripe, before the outcome is shown. Compare with other readers, and see how easily ripeness is only noticed afterwards.' },
        { num: '8.10', kind: 'Paper', name: 'The Critical Barrier to Civil War Settlement',
          paper: { authors: 'Barbara F. Walter', year: 1997, title: 'The Critical Barrier to Civil War Settlement', venue: 'International Organization 51 (3): 335–364', doi: '10.1162/002081897550384' },
          introduces: [], deps: ['intl-4.2', 'intl-8.9'], refs: ['Handbook: Walter'],
          pic: 'Agree a peace in which one side must hand in its arms first. See the deal fail although both prefer it, then add an outside guarantor, phased steps or shared command. Rebuild the paper’s table of settlements with and without guarantees, and look for hidden selection.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Keeping and building peace',
      summary: String.raw`Peace can mean that the guns are silent, or that people also live without fear and humiliation. This chapter compares the tools: blue helmets, written agreements, shared government, truth commissions, local elders and peace movements. Much of the evidence is hard to read, because help is sent to the worst places. The failure in Rwanda in 1994 is studied through its documents, with care for those who died and survived.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'Negative and positive peace', deps: ['intl-3.1'], refs: ['Baylis ch. 14', 'Leiden Peace and Conflict Studies'],
          pic: 'Score dated societies on battle deaths, homicide, hunger, voice and equal treatment. Change what counts as peace and see the ranking turn over. Then ask how far the word can stretch before it means everything good.' },
        { num: '9.2', kind: 'Paper', name: 'Violence, Peace, and Peace Research',
          paper: { authors: 'Johan Galtung', year: 1969, title: 'Violence, Peace, and Peace Research', venue: 'Journal of Peace Research 6 (3): 167–191', doi: '10.1177/002234336900600301' },
          introduces: [], deps: ['intl-9.1'], refs: ['Baylis ch. 14'],
          pic: 'Apply Galtung’s test, the gap between what is and what could be, to tuberculosis deaths in 1700 and in 2000. Decide when an avoidable death becomes violence, sort further cases by actor and intent, and note where critics draw the line.' },
        { num: '9.3', kind: 'Principle', name: 'Peacekeeping: consent, impartiality, minimum force', deps: ['intl-7.4'], refs: ['Baylis ch. 21'],
          pic: 'Read short passages from real mandates for Suez, Congo, Cyprus, Cambodia, East Timor and Mali. Code the tasks and the use of force allowed, then remove consent halfway through a model mission and see which tasks become impossible.' },
        { num: '9.4', kind: 'Paper', name: 'Does Peacekeeping Keep Peace?',
          paper: { authors: 'Virginia Page Fortna', year: 2004, title: 'Does Peacekeeping Keep Peace? International Intervention and the Duration of Peace After Civil War', venue: 'International Studies Quarterly 48 (2): 269–292', doi: '10.1111/j.0020-8833.2004.00301.x' },
          introduces: [], deps: ['intl-9.3', 'epi-4.13', 'epi-9.5'], refs: ['Handbook: Walter'],
          pic: 'Compare how long peace lasts with and without peacekeepers. The raw curves look alike, because missions go to the harder cases. Adjust for difficulty, watch the curves part, and test how strong a hidden cause would have to be to undo the result.' },
        { num: '9.5', kind: 'Paper', name: 'UN Peacekeeping and Civilian Protection',
          paper: { authors: 'Lisa Hultman, Jacob Kathman and Megan Shannon', year: 2013, title: 'United Nations Peacekeeping and Civilian Protection in Civil War', venue: 'American Journal of Political Science 57 (4): 875–891', doi: '10.1111/ajps.12036' },
          introduces: [], deps: ['intl-9.4', 'stat-13.11'], refs: ['E-IR ch. 11'],
          pic: 'Plot monthly mission size and civilian deaths for African missions. Lag one series, split troops from police and observers, and see which numbers go with fewer deaths. Then look at who sends the troops, who pays, and what missions did wrong.' },
        { num: '9.6', kind: 'Event', name: 'Rwanda 1994: the warnings and the replies', deps: ['intl-9.3'], refs: ['Baylis ch. 33', 'E-IR ch. 11'],
          pic: 'Read the cable of 11 January 1994, the reply, and Security Council records from the National Security Archive in date order. Before opening each next document, write down what was known, who knew it and what could still be done. Nothing is simulated or scored: the lesson measures delay and choice, and points to Rwandan testimony archives.' },
        { num: '9.7', kind: 'Method', name: 'Reading peace agreements at scale', deps: ['ling-6.9', 'epi-2.9'], refs: ['Handbook: Walter'],
          pic: 'Tag clauses of agreements in the open PA-X database on ceasefire, power, land, prisoners and women. Compare stages from first talks to final text, across Mindanao, Colombia, Nepal and Sudan, and find which promises tend to be postponed.' },
        { num: '9.8', kind: 'Hypothesis', name: 'Sharing power after war (contested)', deps: ['intl-8.10', 'polsci-7.9', 'polsci-7.3'], refs: ['Handbook: Walter'],
          pic: 'Design a government for a divided invented country: seats, vetoes, army quotas, autonomy. Compare with the bargains of Burundi, Bosnia, Lebanon and Northern Ireland, and find the point where safeguards for each group freeze the whole.' },
        { num: '9.9', kind: 'Hypothesis', name: 'Women at the peace table (effect debated)', deps: ['intl-9.7'], refs: ['Baylis ch. 17', 'Handbook: Sjoberg & Tickner'],
          pic: 'Fill the seats of dated talks in Liberia, Northern Ireland, Colombia and Yemen, and compare presence, influence and clauses won. Then test the claim that such agreements last longer: change the sample and see how much the evidence can carry.' },
        { num: '9.10', kind: 'Concept', name: 'Truth, trials or amnesty?', deps: ['intl-9.7', 'intl-4.2'], refs: ['Baylis ch. 32'],
          pic: 'Balance truth, punishment, safety and repair under pressure from generals, survivors and voters. Compare what Argentina, South Africa, Sierra Leone and Rwanda’s gacaca courts chose and what each left undone, using their own published reports.' },
        { num: '9.11', kind: 'Concept', name: 'Peace from below: Borama, Bougainville and others', deps: ['intl-9.1', 'soc-8.4'], refs: ['Leiden Peace and Conflict Studies'],
          pic: 'Reconstruct the steps by which elders at Borama (Somaliland, 1993) and leaders on Bougainville made peace: who called the meeting, who fed it, who witnessed. Then swap in a donor’s timetable and budget, and see which steps no longer work.' },
        { num: '9.12', kind: 'Phenomenon', name: 'Peace movements: do they change policy?', deps: ['intl-9.1', 'intl-8.7', 'epi-6.2'], refs: ['Barash & Webel ch. 11', 'E-IR ch. 7'],
          pic: 'Before the result is shown, rate the odds of dated campaigns: the women’s congress at The Hague in 1915, the drive against atmospheric tests before 1963, the Nevada–Semipalatinsk movement in Kazakhstan from 1989. Then remove the movement from each timeline and judge what other cause could explain the change. Add campaigns nobody remembers and rate again.' },
        { num: '9.13', kind: 'Principle', name: 'Responsibility to protect (application contested)', deps: ['intl-9.6', 'intl-7.10', 'intl-7.11'], refs: ['Baylis ch. 33', 'E-IR ch. 11'],
          pic: 'Set paragraphs 138–139 of the 2005 World Summit Outcome beside speeches on Kenya, Libya and Myanmar. Mark what states agreed to and what they did not, and track how support changed after Libya in 2011, including Brazil’s “responsibility while protecting”.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Trade, money and aid as politics',
      summary: String.raw`Economic ties make countries richer and also give them handles on each other. This chapter starts at home, where tariffs help some and hurt others, and moves to trade wars, blocs and sanctions. It then asks who really decides in the lending institutions, how firms bargain with their hosts, and who receives aid and why. Whether aid brings growth is left to economic history. The economics of trade itself is taken from the microeconomics collection.`,
      items: [
        { num: '10.1', kind: 'Model', name: 'Who wants a tariff?', deps: ['micro-3.17', 'micro-9.16', 'soc-8.1'], refs: ['Handbook: Milner', 'MIT 17.41 session 14'],
          pic: 'Give voters jobs, skills and shopping baskets, and open the border. See coalitions form by class when workers can move and by industry when they cannot. Then spread the costs thinly and focus the gains, and see a small lobby win against many.' },
        { num: '10.2', kind: 'Model', name: 'Tariff wars and reciprocal cuts', deps: ['micro-1.10', 'game-5.3', 'intl-10.1'], refs: ['Handbook: Milner', 'MIT 17.41 session 15'], pic: 'Raise a tariff to turn prices your way while your partner stays silent, and find the rate that suits you best. Then let partners answer until everybody is worse off, and look for reciprocal cuts that no side wants to leave, as in the trade agreements the United States began to sign after 1934.' },
        { num: '10.3', kind: 'Principle', name: 'Most-favoured treatment and trade blocs', deps: ['intl-10.2', 'micro-1.11'], refs: ['Baylis ch. 28', 'E-IR ch. 8'],
          pic: 'Set one tariff for all partners, then a zero tariff for a chosen club. See new trade created and cheaper outside trade diverted. Try the member lists of the African Continental Free Trade Area, Mercosur and RCEP, and find who gains from being let in.' },
        { num: '10.4', kind: 'Model', name: 'The obsolescing bargain: firms and host states', deps: ['intl-4.2', 'intl-1.4'], refs: ['Handbook: Tomz', 'E-IR ch. 8'],
          pic: 'Bargain as a government with a foreign mining firm, before and after the mine is dug. Once the money is in the ground the power shifts, and the firm, foreseeing it, may never come. Try a contract, shared ownership or an outside tribunal, compare Zambia’s copper with Botswana’s diamonds, and see what each remedy costs voters.' },
        { num: '10.5', kind: 'Concept', name: 'Uneven dependence as a source of power', deps: ['intl-1.7', 'micro-3.16'], refs: ['Handbook: Baldwin', 'E-IR ch. 8'],
          pic: 'Take open trade shares for pairs such as Nepal and India, Lesotho and South Africa, Australia and China. Cut one product and count the months each side needs to replace it. Learn that a large total matters less than having nowhere else to go.' },
        { num: '10.6', kind: 'Paper', name: 'Weaponized Interdependence',
          paper: { authors: 'Henry Farrell and Abraham L. Newman', year: 2019, title: 'Weaponized Interdependence: How Global Economic Networks Shape State Coercion', venue: 'International Security 44 (1): 42–79', doi: '10.1162/isec_a_00351' },
          introduces: [], deps: ['soc-3.1', 'intl-10.5'], refs: ['Handbook: Tomz'],
          pic: 'Grow a payments network in which newcomers prefer busy hubs. Then ask what the host of a hub can see and whom it could shut out. Add a rival hub or more links, and weigh the safety gained against the efficiency lost.' },
        { num: '10.7', kind: 'Hypothesis', name: 'Do sanctions work? (contested)', deps: ['intl-10.5', 'epi-6.2', 'intl-4.5'], refs: ['Handbook: Baldwin'],
          pic: 'Pick cases from the open Global Sanctions Data Base and define success: a stated aim, a talk opened, a signal sent. Watch the rate change, add threats that worked without use, and set the measured harm to ordinary people beside it.' },
        { num: '10.8', kind: 'Concept', name: 'One state, one vote, or votes by quota?', deps: ['polsci-7.3', 'intl-7.4'], refs: ['Handbook: Tomz', 'Baylis ch. 28'],
          pic: 'Vote on the same loan in a room with equal votes and in one with IMF quotas. Rebuild the quotas from economic size, openness or population, and see who can block at an 85 per cent majority and which regions gain or lose.' },
        { num: '10.9', kind: 'Event', name: 'A New International Economic Order, 1974', deps: ['intl-2.13', 'micro-1.10'], refs: ['Baylis ch. 11, 27'],
          pic: 'Sort the demands in the UN declaration of May 1974: control of resources, commodity prices, debt, technology. Mark which became rules, which came back under new names and which vanished, and test the claim about falling commodity prices from different starting years.' },
        { num: '10.10', kind: 'Paper', name: 'Who Gives Foreign Aid to Whom and Why?',
          paper: { authors: 'Alberto Alesina and David Dollar', year: 2000, title: 'Who Gives Foreign Aid to Whom and Why?', venue: 'Journal of Economic Growth 5 (1): 33–63', doi: '10.1023/A:1009874203400' },
          introduces: [], deps: ['stat-12.1', 'intl-7.6'], refs: ['MIT 17.41 sessions 16–17', 'Handbook: Hönke & Lederer'],
          pic: 'Guess who receives aid from need alone, then add colonial past, UN voting and openness, donor by donor. Compare the gaps the paper reports for France, Japan and the Nordic donors with recent data that include donors such as China, India and Türkiye where figures exist.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Migration and refuge',
      summary: String.raw`People have always moved, but passports, quotas and refugee status are fairly recent. The chapter begins with counting and definitions, since both shape what we think we see. It then follows duties to those who flee, the link between development and emigration, wages, money sent home and the sharing of responsibility. People on the move are treated as persons with choices, not as floods or waves.`,
      items: [
        { num: '11.1', kind: 'Method', name: 'Counting migrants: stocks, flows and borders that move', deps: ['demo-8.3'], refs: ['Handbook: Lahav & Lavenex', 'Baylis ch. 26'],
          pic: 'Count migrants by birthplace, by passport and by time of stay, and get three different totals. Then let a border move, as in 1991, so that people become migrants without a step, and turn a stock of people into an estimate of yearly flows.' },
        { num: '11.2', kind: 'Definition', name: 'Who is a refugee? Four texts compared', deps: ['intl-6.3'], refs: ['Baylis ch. 26', 'E-IR ch. 11'],
          pic: 'Decide invented cases under the 1951 Convention, the 1967 Protocol, the OAU Convention of 1969 and the Cartagena Declaration of 1984. Move the date, the border or the cause of flight, and find who is protected under one text and missed by another.' },
        { num: '11.3', kind: 'Principle', name: 'Non-refoulement: no return to danger', deps: ['intl-11.2'], refs: ['Baylis ch. 26', 'E-IR ch. 5'],
          pic: 'Follow one invented traveller to a land border, a ship, an airport zone and a third country. Decide at each point whether a return would break the rule. Compare the 1951 text and later cases, and see where states and courts still disagree.' },
        { num: '11.4', kind: 'Phenomenon', name: 'Most displaced people stay close to home', deps: ['intl-11.2', 'geog-8.5'], refs: ['Baylis ch. 26'],
          pic: 'Guess the top ten host countries, then load open UNHCR data. Rank hosts by number, per inhabitant and per unit of income, and add people displaced inside their own country. See Lebanon, Uganda, Colombia, Iran and Bangladesh change places.' },
        { num: '11.5', kind: 'Invention', name: 'Statelessness and the Nansen passport', deps: ['intl-1.1', 'intl-11.2'], refs: ['Baylis ch. 26'],
          pic: 'Combine invented birth and descent rules of several countries and find the child who falls through every gap. Then issue a paper like the Nansen certificate of 1922, choose who accepts it, and see what it lets a person do and what it still does not.' },
        { num: '11.6', kind: 'Model', name: 'Networks that keep migration going', deps: ['demo-8.3', 'soc-1.8'], refs: ['Handbook: Lahav & Lavenex'],
          pic: 'Send one pioneer from a village and let each settled person lower the cost for kin. Watch a path form between two unlikely places. Then remove the first cause, such as a wage gap or a labour scheme, and see the movement go on without it.' },
        { num: '11.7', kind: 'Paper', name: 'The Hypothesis of the Mobility Transition',
          paper: { authors: 'Wilbur Zelinsky', year: 1971, title: 'The Hypothesis of the Mobility Transition', venue: 'Geographical Review 61 (2): 219–249', doi: '10.2307/213996' },
          introduces: [], deps: ['demo-7.4', 'intl-11.1'], refs: ['Handbook: Lahav & Lavenex'],
          pic: 'Put Zelinsky’s five phases in order and draw the curves of rural, urban and foreign moves you expect in each. Compare with his sketch, then with open data: across countries emigration rises and later falls with income. Follow single countries through time to see whether they walk along that hump.' },
        { num: '11.8', kind: 'Paper', name: 'The Impact of the Mariel Boatlift',
          paper: { authors: 'David Card', year: 1990, title: 'The Impact of the Mariel Boatlift on the Miami Labor Market', venue: 'ILR Review 43 (2): 245–257', doi: '10.1177/001979399004300205' },
          introduces: [], deps: ['causal-6.10', 'micro-11.4'], refs: ['Handbook: Lahav & Lavenex'],
          pic: 'Compare Miami wages before and after the arrivals of 1980 with cities you choose. Change the comparison cities, or narrow the group of workers until few people remain in the sample, and see how later researchers read the same event so differently.' },
        { num: '11.9', kind: 'Phenomenon', name: 'Remittances: money sent home', deps: ['macro-6.1', 'intl-11.6'], refs: ['Baylis ch. 27'],
          pic: 'Send a month’s pay home along corridors with different fees, and compare what arrives. Then set World Bank series of remittances beside aid and foreign investment for Nepal, Tonga, Honduras and Senegal, and see how each behaves in a bad year.' },
        { num: '11.10', kind: 'Model', name: 'Sharing responsibility for refugees', deps: ['intl-11.4', 'game-7.3', 'intl-5.6'], refs: ['Baylis ch. 26'],
          pic: 'Divide places by population, income, space or past effort, and see which states each key favours. Let states pay instead of host, or match families and towns by their wishes. Then compare the result with what the 2018 Global Compact asks and does not require.' },
        { num: '11.11', kind: 'Event', name: 'Partition, 1947: a line and the people it moved', deps: ['intl-2.10', 'intl-11.1'], refs: ['Baylis ch. 4, 11'],
          pic: 'Work with district tables of the 1941 and 1951 censuses for Punjab and Bengal. Estimate how many people are missing or moved under stated assumptions, and see why totals differ. Then set the number beside open oral testimony, by choice and with a content note.' },
        { num: '11.12', kind: 'Hypothesis', name: 'Will climate drive mass migration? (contested)', deps: ['intl-11.6', 'intl-11.2', 'climate-9.4'], refs: ['Baylis ch. 24, 26'],
          pic: 'Take apart a headline forecast: people at risk, share who leave, how far, for how long. Change each guess and see the range explode. Compare with cases of people who stay, move nearby or are too poor to move, and with the 2023 Falepili treaty between Tuvalu and Australia.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Shared seas, skies and rivers',
      summary: String.raw`No state owns the high seas, the ozone layer or the orbits, yet each can spoil them for all. The chapter starts with an old quarrel over free seas and ends with waste in orbit and germs that need no visa. Between them come agreements that work, and others that ask for little. The question throughout is how to make joining, and staying in, worth more than leaving.`,
      items: [
        { num: '12.1', kind: 'Concept', name: 'Free sea or closed sea? Grotius and his critics', deps: ['micro-12.8', 'law-12.12'], refs: ['E-IR ch. 5'], pic: 'Match claims from Grotius’s Mare liberum (1609), Serafim de Freitas and John Selden to the companies and crowns behind them. Then bring in the open ports of the Indian Ocean and the reported protest of the ruler of Makassar against a Dutch monopoly, and judge how new the free sea was.' },
        { num: '12.2', kind: 'Concept', name: 'The 200-mile zone: who gained a sea?', deps: ['intl-12.1', 'geog-1.4', 'law-12.6'], refs: ['E-IR ch. 5'], pic: 'Guess which states gained most sea when the 1982 convention let coasts claim resources out to 200 miles, then check with open boundary data. Rank by area, per person and per kilometre of coast, switch overseas territories on and off, and see Kiribati, France and landlocked Bolivia change places. Propose a fairer rule and test who would have signed.' },
        { num: '12.3', kind: 'Principle', name: 'Straits, canals and the right of passage', deps: ['intl-12.2', 'ops-9.11'], refs: ['Handbook: Baldwin'], pic: 'Bring a cargo ship, a warship and a tanker in wartime to Malacca, the Bosporus and the Suez Canal. Read the short rule for each place, from the conventions of 1888, 1936 and 1982, decide who may stop whom, and find where the state on the shore keeps or loses control.' },
        { num: '12.4', kind: 'Paper', name: 'Self-Enforcing International Environmental Agreements',
          paper: { authors: 'Scott Barrett', year: 1994, title: 'Self-Enforcing International Environmental Agreements', venue: 'Oxford Economic Papers 46 (Supplement 1): 878–894', doi: '10.1093/oep/46.Supplement_1.878' },
          introduces: [], deps: ['game-1.9', 'intl-6.11'], refs: ['Handbook: Mitchell', 'MIT 17.41 session 18'],
          pic: 'Let countries join or leave a pact to cut pollution. Find the number at which nobody wants to change sides. Sadly it is large only when the pact gains little. Try trade limits, minimum numbers or side payments, and see which one moves the trap.' },
        { num: '12.5', kind: 'Event', name: 'The ozone treaty that worked', deps: ['intl-12.4', 'climate-2.13'], refs: ['Baylis ch. 24', 'Handbook: Mitchell'],
          pic: 'Take away one support at a time from the Montreal Protocol of 1987: trade rules, later deadlines and a fund for poorer countries, regular tightening, substitutes. See which loss undoes most of the fall in production, then try to move the recipe to carbon.' },
        { num: '12.6', kind: 'Concept', name: 'Fair shares of a carbon budget (contested)', deps: ['climate-7.13', 'intl-7.4', 'game-8.6'], refs: ['Baylis ch. 24', 'MIT 17.41 session 19'],
          pic: 'Divide the remaining budget by present emissions, by people, by past emissions or by means. See India, the United States, Tuvalu and Saudi Arabia rise and fall. Compare your key with the words “common but differentiated responsibilities” and with real pledges.' },
        { num: '12.7', kind: 'Concept', name: 'Antarctica: claims put to sleep', deps: ['intl-1.3', 'intl-6.8'], refs: ['E-IR ch. 5'],
          pic: 'Lay the seven claims on the map, three of which overlap, then read Article IV of the 1959 treaty and find how it lets each side believe it gave up nothing. Test what happens to the bargain when mining, tourism or a new party arrives.' },
        { num: '12.8', kind: 'Principle', name: 'Common heritage: the deep seabed', deps: ['intl-12.2', 'intl-10.9'], refs: ['E-IR ch. 5'],
          pic: 'Set the rules for a seabed no state owns, from Arvid Pardo’s speech for Malta in 1967 to the 1982 convention: who may explore, who shares profits, who may say stop. Weigh minerals against poorly known life, and hear why Pacific governments disagree.' },
        { num: '12.9', kind: 'Method', name: 'Tuna without borders: the vessel-day scheme', deps: ['ecol-10.2', 'intl-12.2', 'soc-8.4'], refs: ['Handbook: Mitchell'],
          pic: 'Manage tuna that swim through the waters of eight Pacific island states. Sell licences alone and be played off against each other, or sell fishing days together as the Parties to the Nauru Agreement do. Find the pressure that would make one member leave.' },
        { num: '12.10', kind: 'Hypothesis', name: 'Will rivers bring wars or treaties? (contested)', deps: ['intl-6.8', 'intl-3.6', 'hydro-12.9'], refs: ['Handbook: Mitchell'], pic: 'Share a river between an upstream dam and downstream fields in wet and dry years. Compare fixed volumes with percentage shares, and add power or flood warnings to the bargain. Then match your design to the terms of the Senegal, Mekong and Nile agreements, and count which rivers have quarrels, treaties or both.' },
        { num: '12.11', kind: 'Paper', name: 'Collision Frequency of Artificial Satellites',
          paper: { authors: 'Donald J. Kessler and Burton G. Cour-Palais', year: 1978, title: 'Collision frequency of artificial satellites: The creation of a debris belt', venue: 'Journal of Geophysical Research: Space Physics 83 (A6): 2637–2646', doi: '10.1029/JA083iA06p02637' },
          introduces: [], deps: ['soc-5.8', 'tech-12.3', 'micro-12.11'], refs: ['Handbook: Mitchell'],
          pic: 'Launch satellites into a shell and let fragments make more fragments in a simplified model. Find when debris grows even after launches stop. Then add clean-up duties or launch fees, and see why each operator hopes the others will pay.' },
        { num: '12.12', kind: 'Concept', name: 'Weakest link: disease control across borders', deps: ['epi-10.4', 'epi-10.14', 'game-1.9'], refs: ['Baylis ch. 25', 'MIT 17.41 session 1'],
          pic: 'Spend a shared budget on surveillance, labs and vaccines in five model countries. For wiping out a disease the weakest country decides; for a new vaccine the best laboratory does. Then divide scarce doses by wealth or by risk and compare deaths and trust.' },
      ],
    },
  ],
};
