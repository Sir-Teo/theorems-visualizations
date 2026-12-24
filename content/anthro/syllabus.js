// Syllabus — Anthropology (curated course; see collection.js for references)
//
// Sources consulted (research pass, December 2026):
//   Textbooks
//   - Hasty, Lewis & Snipes, Introduction to Anthropology (OpenStax, 2022), cited “OpenStax”: contents read
//     from the page data (1 What is anthropology; 2 Methods; 3 Culture concept; 6 Language; 7 Economic;
//     8 Political; 9 Inequalities; 10 Migration; 11 Kinship; 12 Gender; 13 Religion; 14 Food; 15 Media;
//     16 Art, music, sport; 17 Medical; 18 Human–animal; 19 Indigenous anthropology; 20 On the ground).
//     https://openstax.org/books/introduction-anthropology/pages/1-introduction
//   - Brown, McIlwraith & Tubelle de González, Perspectives, 2e (2020), cited “Perspectives”: the book site
//     refused automated access; the order of chapters 1–11 and chapter 19 is taken from catalogue records.
//     https://pressbooks.pub/perspectives2e/ · https://open.umn.edu/opentextbooks/textbooks/464
//   - Eriksen, Small Places, Large Issues, 4e (2015): contents not retrieved, cited by topic only.
//   Courses
//   - MIT 21A.00 Introduction to Anthropology (Spring 2022), calendar and readings: fieldwork, politics and
//     ritual, ritual design, representing culture, cities. The course builds on kinship and ritual.
//     https://ocw.mit.edu/courses/21a-00-introduction-to-anthropology-spring-2022/pages/readings/
//   - Oxford, School of Anthropology, pre-course reading list for social anthropology.
//     https://www.isca.ox.ac.uk/sites/default/files/anthro/documents/media/sa_reading_list.pdf
//   - Cambridge SAN1 and SAN2 (methods and comparison; politics, economy, religion, kinship): seen only as
//     search summaries, the paper guide itself was not served. https://www.socanth.cam.ac.uk/node/237
//   Second pass, an editor other than the planner, compared the plan with two further lists:
//   - Stanford Anthro 1S (Summer 2026), weekly plan read: culture and colonialism, race and gender, body, fieldwork,
//     gift and exchange, border and immigration, time and space, war and violence.
//     https://edit-summer.stanford.edu/sites/summer/files/media/file/anthro_1s_syllabus_summer_2026.pdf
//   - Kottak, ISBN 0073531049 (2010), publisher’s contents page read: adds the world system, applied anthropology and
//     global issues. https://highered.mheducation.com/sites/0073531049/information_center_view0/table_of_contents.html
//   - Also HRAF, Ethnographic Insights Across Cultures (emotions, house, calendars, selfhood) and the UCL ANTH0004
//     topic list, seen as a search summary (personhood, embodiment).
//   Added from them: function, multi-sited and online fieldwork, the relational person, households across borders,
//   commodity chains, structural violence, funerals, choice between healers, emotion words, language revival, art or
//   artefact, habitus, commensality, and a development project.
//   Works named in refs only, checked in Crossref: Marcus 1995 (10.1146/annurev.an.24.100195.000523), Radcliffe-Brown
//     1935 (10.1525/aa.1935.37.3.02a00030), Farmer 2004 (10.1086/382250), Galtung 1969 (10.1177/002234336900600301),
//     Glick Schiller, Basch & Szanton Blanc 1995 (10.2307/3317464), Jackson et al. 2019 (10.1126/science.aaw8160),
//     Sparks & Jantz 2002 (10.1073/pnas.222389599), Gravlee et al. 2003 (10.1525/aa.2003.105.1.125). Hertz 1907 is
//     L’Année sociologique 10: 48–137. Books cited from general knowledge: Mintz 1985, Lutz 1988, Strathern 1988,
//     Ferguson 1990, Bourdieu 1979. Gell 1996 is the Journal of Material Culture article on Vogel’s net.
//   Encyclopedia
//   - The Open Encyclopedia of Anthropology, cited “OEA” with the entry name; full A–Z list of entries read.
//     https://www.anthroencyclopedia.com/articles-a-to-z/A
//   Open data and public-domain texts that the lessons rely on
//   - D-PLACE (Ethnographic Atlas, Standard Cross-Cultural Sample): https://d-place.org
//   - Kinbank kin terms, doi 10.1371/journal.pone.0283218 · Pulotu: https://pulotu.com
//   - Open Khipu Repository: https://zenodo.org/records/18025748
//   - CLICS colexification data, used by Jackson et al. 2019: https://clics.clld.org
//   - Argonauts of the Western Pacific: https://www.gutenberg.org/ebooks/55822
//   - Morgan, Ancient Society: https://www.gutenberg.org/ebooks/45950
//   - Southern Sudan at the Pitt Rivers Museum: https://southernsudan.prm.ox.ac.uk
//   - PNAD 1976, the Brazilian survey with an open colour question (IBGE library):
//     https://biblioteca.ibge.gov.br/visualizacao/periodicos/59/pnad_1976_v1_t8_br.pdf
//   Case records: G’psgolox pole, https://research.cgu.edu/cultural-property-disputes-resource/cpdr/gpsgolox-totem-pole/
//   · Rivers’s genealogies in the Mabo case, https://mabonativetitle.com/info/documentaryEvidence.htm
//
// Landmark papers: DOIs, volumes and first pages checked against the Crossref API (for the
//   10.2307 JSTOR records Crossref and OpenAlex give no last page: 4.2 was confirmed in a second record; check the last
//   page of 1.10, 3.3, 3.7, 5.9 and 6.5 when written). Without a DOI: Mauss 1925
//   (fr.wikisource.org/wiki/Essai_sur_le_don: L’Année sociologique, n.s. 1, 1923–1924; catalogues differ on the
//   pages, so none are given); Van Gennep 1909 (Nourry, title page and universalis.fr bibliography); Firmin 1885
//   (BnF scan on archive.org); Barth 1969 (library record oeaw.ac.at/resources/Record/990003290970504498);
//   Geertz 1972 (amacad.org confirms the Winter 1972 issue and links the 2005 reprint); Hau’ofa 1994 (hdl.handle.net/10125/12960); Smith 1999 (musée du quai Branly
//   library record 000105297).
//
// Left out, and why:
//   - Human evolution, primates, migration out of Africa: `bighist` and `popgen`. Excavation: Archaeology.
//   - Sounds, grammar, language families, colour-term universals, linguistic relativity, creoles: `ling` (cited).
//   - Commons and segregation models: `soc` (cited). Demographic rates and kin counts: `demo` (cited).
//   - Doctrines and histories of single religions, the ethics of relativism as philosophy, general survey design,
//     myths as literature, weaving and pottery, schooling, and museums as institutions belong to other new
//     collections. Only the ethnographic side is kept here.
//   - Owned by collections planned at the same time, so removed here: body counting (elem), etak (ocean), chaîne
//     opératoire (archaeo, craft), reading khipu numbers (acct, archaeo, craft; the 2005 paper stays here), sand drawing
//     (recm), savings circles (econh), explanatory models of illness (clin), coding of texts (exper), TK Labels (media).
//     Once those exist, link with deps. Dropped as too narrow: kin-word algebra, Apache silence, the pawukon calendar.
//   - Media, sport, tourism, finance and the anthropology of science appear in most handbooks but not in the core
//     of the courses consulted; they are candidates for a later chapter.
//
// Care rules for authors: do not show secret, sacred or restricted images, songs or designs. Do not show the dead or
//   human remains. Use the names people use for themselves, with the older name only as a historical label. Date every
//   account (“in the 1930s”), and mark invented data as invented. Where a community protocol exists, follow it.
export default {
  collection: 'anthro',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Making the familiar strange',
      summary: String.raw`Anthropology starts with a change of position. Other people’s habits make sense from inside, and your own look odd from outside. This chapter gives the basic tools: culture, relativism as a method, insider and outsider descriptions, comparison and explanation by function. It also shows where each tool is disputed and where it fails.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'Ethnocentrism', deps: [], refs: ['OpenStax §1.3', 'Perspectives ch. 1'],
          pic: 'Rate twelve everyday habits as normal or odd, then change the home place from which they are judged. Watch your own list turn odd, and mark which words in each description already carried a judgement.' },
        { num: '1.2', kind: 'Paper', name: 'Body Ritual among the Nacirema',
          paper: { authors: 'Horace Miner', year: 1956, title: 'Body Ritual among the Nacirema', venue: 'American Anthropologist 58 (3): 503–507', doi: '10.1525/aa.1956.58.3.02a00080' },
          introduces: [], deps: ['anthro-1.1'], refs: ['OpenStax ch. 1'],
          pic: 'Read short paraphrased clues about a people and guess who they are; each reveal costs a point. Then write your own morning in the same exotic voice and see which word choices create the distance.' },
        { num: '1.3', kind: 'Concept', name: 'Culture: one word, many definitions', deps: ['anthro-1.1'], refs: ['OpenStax ch. 3', 'OEA: Culture'],
          pic: 'Sort twenty cases, from a sneeze to a wedding toast, under four rival definitions: learned habit, shared meaning, whole way of life, contested practice. Find the cases on which the definitions disagree.' },
        { num: '1.4', kind: 'Phenomenon', name: 'Unspoken rules appear when they are broken', deps: ['anthro-1.3'], refs: ['OpenStax §3.3'],
          pic: 'Step into invented scenes, such as a lift, a queue and a shared meal, and move one person or gesture at a time. From the reactions, write the rule nobody stated, then test it on a new scene.' },
        { num: '1.5', kind: 'Principle', name: 'Cultural relativism as a method', deps: ['anthro-1.1', 'anthro-1.3'], refs: ['OpenStax §1.6', 'Perspectives ch. 2'],
          pic: 'Take one practice at a time and first restore its context by opening cards on place, aims and alternatives; only then may you judge. Compare your judgement before and after, and see that understanding and approving are separate dials.' },
        { num: '1.6', kind: 'Paradox', name: 'Relativism meets human rights (contested)', deps: ['anthro-1.5'], refs: ['OEA: Human rights'],
          pic: 'Set the 1947 statement of the American Anthropological Association beside the 1948 Universal Declaration and the Association’s 1999 declaration. Match clause to clause, mark real conflicts, and test whether “tolerate everything” contradicts itself.' },
        { num: '1.7', kind: 'Concept', name: 'Emic and etic descriptions', deps: ['anthro-1.3', 'ling-2.1'], refs: ['OEA: Emic and etic', 'OpenStax §1.7'],
          pic: 'Describe one event twice, once with categories the participants use and once with an outside observer’s units. Drag details between the two accounts and find those that vanish in each.' },
        { num: '1.8', kind: 'Method', name: 'Cross-cultural comparison', deps: ['anthro-1.7', 'epi-4.6'], refs: ['OpenStax §1.6'],
          pic: 'Choose two coded variables from the Ethnographic Atlas in D-PLACE and build the cross-table yourself. Open single societies to see the source and the date behind each code, then recode doubtful ones and see how strong the link remains.' },
        { num: '1.9', kind: 'Paradox', name: 'Galton’s problem: societies are not independent', deps: ['anthro-1.8', 'ling-9.1'], refs: ['Eriksen: comparison'],
          pic: 'Let a trait pass down an invented family tree of societies and spread to neighbours. A strong correlation appears with no causal link; sample one society per branch and watch the evidence shrink.' },
        { num: '1.10', kind: 'Paper', name: 'On a Method of Investigating the Development of Institutions',
          paper: { authors: 'Edward B. Tylor', year: 1889, title: 'On a Method of Investigating the Development of Institutions; Applied to Laws of Marriage and Descent', venue: 'The Journal of the Anthropological Institute of Great Britain and Ireland 18: 245–272', doi: '10.2307/2842423' },
          introduces: ['anthro-1.8', 'anthro-1.9'], deps: [], refs: ['Eriksen: comparison'],
          pic: 'Rebuild Tylor’s argument: compute how many “adhesions” chance alone would give between residence and avoidance customs, and compare with his counts. Then raise Galton’s question from the printed discussion and merge related peoples.' },
        { num: '1.11', kind: 'Hypothesis', name: 'Human universals (contested)', deps: ['anthro-1.7', 'anthro-1.9', 'behav-6.9'], refs: ['OpenStax §1.4', 'Eriksen: nature and society'],
          pic: 'Take a proposed universal, such as music, marriage or incest rules, and widen or narrow its definition. See how a loose definition survives every counterexample and says little, while a sharp one starts to fail.' },
        { num: '1.12', kind: 'Hypothesis', name: 'What is a custom for? Explaining by function (contested)', deps: ['anthro-1.3', 'anthro-1.11'], refs: ['Radcliffe-Brown 1935', 'OpenStax §3.5'],
          pic: 'Take one custom out of an invented village and see which others stop working, as Malinowski and Radcliffe-Brown taught. Then put a substitute in its place: if it serves as well, function alone does not explain why this custom is there, or who loses by it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Fieldwork',
      summary: String.raw`Ethnographers learn by staying, joining in and writing down. This chapter follows that work from the first jotting to the coded archive. It adds small numerical methods that fieldworkers use. It also asks what the researcher’s presence changes, and what people have agreed to.`,
      items: [
        { num: '2.1', kind: 'Method', name: 'Participant observation', deps: ['anthro-1.7'], refs: ['OpenStax §2.4', 'Perspectives ch. 3'], pic: 'Live in an invented market town for ten days, then for a year, and choose when to join in, make mistakes and be corrected. The short visit gives the rules people state; the long stay shows slack months, quarrels and what everybody does without saying so.' },
        { num: '2.2', kind: 'Method', name: 'From jottings to field notes', deps: ['anthro-2.1'], refs: ['OEA: Writing anthropology', 'Perspectives ch. 3'],
          pic: 'Watch a short invented scene once, take quick jottings, then write it up after a chosen delay. Separate what you saw, inferred and felt, and compare your note with the replay to find what memory added.' },
        { num: '2.3', kind: 'Concept', name: 'Thick description', deps: ['anthro-2.2'], refs: ['OpenStax §3.2', 'OEA: Ethnography'],
          pic: 'One closing eyelid may be a twitch, a wink, a parody or a rehearsal. Add layers of context until only one reading is left, and find the smallest detail that turns one into another.' },
        { num: '2.4', kind: 'Method', name: 'The ethnographic interview', deps: ['anthro-2.1'], refs: ['OpenStax §2.4'], pic: 'Interview an invented ferry pilot with three kinds of question: a tour (“walk me through a day”), a sorting (“what kinds of … are there?”) and a contrast (“how do these two differ?”). Build the pilot’s own map of his work from the answers, and find a category you would never have asked about.' },
        { num: '2.5', kind: 'Method', name: 'Free listing: what comes to mind first', deps: ['anthro-1.7', 'anthro-2.4'], refs: ['OpenStax §2.5'],
          pic: 'List all the kinds of bread, kin or illness you can in one minute and join the list to an invented group’s. Early and frequent items score high on salience; find where the shared core ends and private knowledge begins.' },
        { num: '2.6', kind: 'Model', name: 'Cultural consensus: competence without an answer key', deps: ['anthro-2.5', 'nla-1.10', 'polsci-5.4'], refs: ['Romney et al. 1986'],
          pic: 'Fill a grid of true-or-false answers from invented villagers whose hidden knowledge you set. The model recovers both the likely answers and each person’s competence from agreement alone, until you split the village into two schools and it breaks.' },
        { num: '2.7', kind: 'Paper', name: 'Culture as Consensus',
          paper: { authors: 'A. Kimball Romney, Susan C. Weller and William H. Batchelder', year: 1986, title: 'Culture as Consensus: A Theory of Culture and Informant Accuracy', venue: 'American Anthropologist 88 (2): 313–338', doi: '10.1525/aa.1986.88.2.02a00020' },
          introduces: ['anthro-2.6'], deps: ['anthro-2.5'], refs: [],
          pic: 'Recreate the paper’s central question: how many people must you ask? Set average competence and the confidence you want, and see why a handful of experts can do where a crowd of guessers cannot.' },
        { num: '2.8', kind: 'Method', name: 'Spot checks: sampling daily life', deps: ['anthro-2.1', 'stat-1.2'], refs: ['OpenStax §2.5'],
          pic: 'Estimate how an invented household spends its day from visits at random moments. Compare with visits only at your convenient hours and with what people recall; night work and childcare are the first to disappear.' },
        { num: '2.9', kind: 'Concept', name: 'Positionality: who is asking?', deps: ['anthro-2.1', 'anthro-2.4', 'epi-6.2'], refs: ['OpenStax §9.4', 'OEA: Ethnography'],
          pic: 'Change the age, gender, language and employer of an invented fieldworker and watch rooms open and close on the village map. Write the short statement a reader needs to judge what this person could and could not see.' },
        { num: '2.10', kind: 'Principle', name: 'Consent that can be asked again', deps: ['anthro-2.1', 'anthro-2.9'], refs: ['Perspectives ch. 3', 'OpenStax ch. 20'],
          pic: 'Run a two-year invented study in which the topic drifts, a photo is reused and a participant changes her mind. Decide at each turn whether to ask again, blur, remove or stop, and see that hiding a name is not enough in a small place.' },
        { num: '2.11', kind: 'Phenomenon', name: 'Restudies that disagree', deps: ['anthro-2.9'], refs: ['Eriksen: fieldwork', 'OEA: Ethnography'],
          pic: 'Take two pairs of accounts, Redfield and Lewis on Tepoztlán and Mead and Freeman on Samoa. Sort each conflict under time, place, informants, question or error, and see how much is left as plain contradiction.' },
        { num: '2.12', kind: 'Method', name: 'A field without a fence: multi-sited and online', deps: ['anthro-2.1', 'anthro-2.9'], refs: ['Marcus 1995', 'OEA: Digital anthropology'],
          pic: 'Study an invented trade in second-hand clothes with thirty days to spend. Follow the thing, the people or the quarrel between a sorting shed, a market and a chat group; see what each trail reveals, how thin your time gets, and who online never knew you were there.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Kinship and relatedness',
      summary: String.raw`Everyone has relatives, but not everyone counts the same people. This chapter teaches how to draw kin, how descent sorts them into groups, and how kin words divide them. Some marriage rules have an exact algebra. Other cases show that care, food and shared houses can make kin as firmly as birth, and ask what a person is.`,
      items: [
        { num: '3.1', kind: 'Method', name: 'Drawing kin: the kinship diagram', deps: ['graph-1.5.3a'], refs: ['OpenStax §11.3', 'Perspectives ch. 8'],
          pic: 'Turn a spoken family story into a diagram of descent, marriage and siblings, then move the “ego” and watch every label change. Hide the usual symbols and find what they cannot show, such as fostering or a third parent.' },
        { num: '3.2', kind: 'Method', name: 'The genealogical method', deps: ['anthro-3.1', 'anthro-2.4'], refs: ['OpenStax §11.1'],
          pic: 'Interview five invented neighbours with only a few plain questions about parents, spouses and children. Join their partial trees, find the conflicts, and see who is forgotten: children who died, distant wives, people one does not name.' },
        { num: '3.3', kind: 'Paper', name: 'A Genealogical Method of Collecting Statistics',
          paper: { authors: 'W. H. R. Rivers', year: 1900, title: 'A Genealogical Method of Collecting Social and Vital Statistics', venue: 'The Journal of the Anthropological Institute of Great Britain and Ireland 30: 74–82', doi: '10.2307/2842619' },
          introduces: ['anthro-3.2'], deps: ['anthro-3.1'], refs: [],
          pic: 'Use an invented pedigree in Rivers’s layout to recover migration, marriage and mortality counts nobody was asked for. Then drop memories of older generations and see which of these statistics fail first.' },
        { num: '3.4', kind: 'Concept', name: 'Descent groups and kindreds', deps: ['anthro-3.1'], refs: ['OpenStax §11.3', 'OEA: Matriliny'],
          pic: 'Light up the relatives counted through men, through women, or through both, for any person in the same tree. Two siblings share a lineage and a kindred, cousins may not; assign a field and a name under each rule and see who receives them.' },
        { num: '3.5', kind: 'Concept', name: 'Cross and parallel cousins', deps: ['anthro-3.4'], refs: ['OpenStax §11.3'],
          pic: 'Click through the four kinds of first cousin and place each in a lineage under patrilineal and matrilineal descent. Find the two kinds that never share your lineage, and so why many languages give them a different name.' },
        { num: '3.6', kind: 'Concept', name: 'Six ways of naming cousins', deps: ['anthro-3.5'], refs: ['OpenStax §11.3', 'Perspectives ch. 8'],
          pic: 'Colour siblings and cousins by the words used for them in languages from Kinbank and D-PLACE, and match each picture to a named pattern. Meet the languages that fit none, and drop the old habit of naming patterns after single peoples.' },
        { num: '3.7', kind: 'Paper', name: 'Classificatory Systems of Relationship',
          paper: { authors: 'A. L. Kroeber', year: 1909, title: 'Classificatory Systems of Relationship', venue: 'The Journal of the Royal Anthropological Institute of Great Britain and Ireland 39: 77–84', doi: '10.2307/2843284' },
          introduces: [], deps: ['anthro-3.6'], refs: [],
          pic: 'Switch Kroeber’s eight principles on and off, such as generation, sex, relative age and the linking relative. Find the smallest set that generates English kin words, then the set for a second language, and see that every system merges some kin.' },
        { num: '3.8', kind: 'Model', name: 'Marriage sections form a Klein four-group', deps: ['anthro-3.5', 'alg-3.28'], refs: ['Eriksen: kinship'],
          pic: 'Use the four sections recorded among the Kariera of Western Australia: pick a person, find the section of spouse and child, and fill the table. The two rules generate a four-element group; swap in another people’s published rule and test whether the table still closes. The names stay historical, since descendants live there today.' },
        { num: '3.9', kind: 'Hypothesis', name: 'Did cattle end matrilineal descent? (contested)', deps: ['anthro-3.4', 'anthro-1.9', 'ling-9.7'], refs: ['Holden & Mace 2003', 'OEA: Matriliny'],
          pic: 'Place cattle and descent codes on a tree of Bantu languages and count changes along its branches. Compare “cattle first” with “descent first”, move one uncertain code, and see how much rests on the tree and how much on the counts.' },
        { num: '3.10', kind: 'Concept', name: 'Kinship made by feeding, care and shared houses', deps: ['anthro-3.4'], refs: ['OEA: Relations', 'OEA: House and home'],
          pic: 'Follow an invented foster child for ten years in a Malay fishing village, a setting inspired by Janet Carsten’s work on Langkawi. Set your own rule for when she becomes kin, by birth, milk, meals or years, and see whom each rule leaves out.' },
        { num: '3.11', kind: 'Phenomenon', name: 'Milk kin, godparents and chosen family', deps: ['anthro-3.10'], refs: ['OEA: Adoption', 'OEA: Relations'],
          pic: 'Add milk kinship as known in Islamic law, Latin American compadrazgo and chosen families to one network. For each tie decide whom you may marry, whom you must help and who inherits, and see that these three duties come apart.' },
        { num: '3.12', kind: 'Concept', name: 'One person or a knot of relations? (contested)', deps: ['anthro-3.10', 'anthro-1.7'], refs: ['OEA: Relations', 'Strathern 1988'],
          pic: 'Draw the same invented woman twice: as one bounded individual, and as the meeting point of gifts, gardens and kin, in the way Marilyn Strathern wrote about Melanesia. Cut one tie in each drawing; then describe a job applicant in London both ways, and test whether any place has only one kind of person.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Marriage, households and gender',
      summary: String.raw`Marriage can join two people, two families or two generations of debt, and no single definition fits all cases. Households grow, split and shrink on a rhythm of their own, and some of them span a border. Gender divides work and rights, but the lines fall in different places and there are not always two. The chapter asks which patterns hold widely and which claims went too far.`,
      items: [
        { num: '4.1', kind: 'Concept', name: 'What counts as a marriage?', deps: ['anthro-1.11', 'anthro-3.4'], refs: ['OpenStax §11.4', 'Perspectives ch. 8'],
          pic: 'Write a definition by ticking rights and duties, then test it on Nuer ghost marriage and marriage between women, Tibetan brothers who share a wife, and the visiting unions of the Na (Mosuo). Each fix that lets one case in tends to throw another out.' },
        { num: '4.2', kind: 'Paper', name: 'The Nayars and the Definition of Marriage',
          paper: { authors: 'E. Kathleen Gough', year: 1959, title: 'The Nayars and the Definition of Marriage', venue: 'The Journal of the Royal Anthropological Institute of Great Britain and Ireland 89 (1): 23–34', doi: '10.2307/2844434' },
          introduces: [], deps: ['anthro-4.1'], refs: [],
          pic: 'Rebuild the case from historical accounts of Kerala: assign the ritual husband, the visiting partner, the mother’s brother and the child’s status to their duties. Then decide, as Gough did, whether any one bundle still deserves the word “marriage”.' },
        { num: '4.3', kind: 'Model', name: 'Where couples live, and who grows up together', deps: ['anthro-3.4'], refs: ['OpenStax §11.2'],
          pic: 'Set the residence rule for an invented village: with the husband’s kin, the wife’s, the mother’s brother’s, or in a new house. After five generations see which kin share a compound, and find a rule that keeps a lineage together.' },
        { num: '4.4', kind: 'Model', name: 'The household has a life cycle', deps: ['anthro-4.3'], refs: ['OpenStax §11.2'],
          pic: 'Run an invented household through births, marriages, division and death. A single census finds many “types” of family; follow one house over time and discover that they may be stages of the same type.' },
        { num: '4.5', kind: 'Concept', name: 'Bridewealth and dowry', deps: ['anthro-4.1'], refs: ['OpenStax §11.4', 'Eriksen: marriage'],
          pic: 'Send goods and rights along arrows between two families and a couple. Compare cattle paid to the bride’s kin, goods given to the bride and service by the groom; see who can use one marriage to pay for the next, and why “buying a wife” misreads the flow.' },
        { num: '4.6', kind: 'Model', name: 'Marriage as alliance between groups', deps: ['anthro-3.5', 'anthro-3.8'], refs: ['Eriksen: marriage and alliance'],
          pic: 'Place lineages in a ring and give one rule: always marry a mother’s brother’s daughter. Wives move one way and gifts the other; compare with direct sister exchange and find how many groups each rule can bind.' },
        { num: '4.7', kind: 'Hypothesis', name: 'Growing up together and avoidance (contested)', deps: ['anthro-1.11', 'popgen-1.14'], refs: ['Eriksen: kinship'],
          pic: 'Compare published marriage patterns from Israeli kibbutzim and from Taiwanese families that raised a son’s future wife. Raise the chance expectation by adding age gaps and rules about dating, and see how much support for Westermarck’s idea remains.' },
        { num: '4.8', kind: 'Concept', name: 'Gender as a social category', deps: ['anthro-1.3', 'anthro-4.3'], refs: ['OpenStax §12.1', 'Perspectives ch. 10'],
          pic: 'Take ten tasks, colours, gestures and garments and assign each to a gender; then change the place and decade. Track which assignments flip, and separate what bodies require from what a time and place expect.' },
        { num: '4.9', kind: 'Phenomenon', name: 'More than two gender categories', deps: ['anthro-4.8', 'anthro-1.7'], refs: ['OpenStax §12.4', 'OEA: Queer anthropology'],
          pic: 'Place Bugis bissu, calabai and calalai, muxe in Juchitán and hijra in South Asia on axes of role, ritual, work and self-description, using their own words where published. See that no one modern label covers them all, and that “two-spirit” is a term chosen in 1990.' },
        { num: '4.10', kind: 'Phenomenon', name: 'Who does which work?', deps: ['anthro-4.8', 'anthro-1.9'], refs: ['OpenStax §7.2', 'D-PLACE: Ethnographic Atlas'],
          pic: 'Guess, then check in the Ethnographic Atlas, who does weaving, pottery, house building, fishing and farming. Find tasks that are nearly always one gender’s and tasks that switch at the next border, and note what the early coders failed to ask.' },
        { num: '4.11', kind: 'Concept', name: 'Who is a parent? Birth, genes and intention', deps: ['anthro-3.10', 'anthro-4.1'], refs: ['OEA: Social reproduction', 'OpenStax ch. 11'],
          pic: 'Separate the genetic, birthing, intending, legal and daily-care parents of a child and give each role to a different person. Apply three invented rule books to the same dispute and see that the technology is new but the question is an old one.' },
        { num: '4.12', kind: 'Phenomenon', name: 'One household in two countries', deps: ['anthro-4.4', 'geog-9.8'], refs: ['Glick Schiller et al. 1995', 'OpenStax ch. 10'],
          pic: 'Run an invented family whose mother works abroad: set wages, visa rules, calls and visits, and decide who cares for whom. Count the household once from each country’s census and once by who feeds and advises whom; then close the border and see which ties hold.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Making a living',
      summary: String.raw`Foragers, herders and farmers all solve problems of risk, season and labour. This chapter turns their solutions into models you can push until they fail. It treats livelihoods as skilled choices with a history, not as steps on a ladder. Old claims about leisure and balance are tested against newer data.`,
      items: [
        { num: '5.1', kind: 'Concept', name: 'Ways of making a living', deps: ['anthro-1.8'], refs: ['OpenStax §7.2', 'Perspectives ch. 5'],
          pic: 'Mix gathering, hunting, fishing, herding and farming in the shares coded for societies in D-PLACE and plot them on a map. Try to draw borders between “foragers” and “farmers”, and find how many peoples sit between the boxes.' },
        { num: '5.2', kind: 'Model', name: 'The seasonal round', deps: ['anthro-5.1', 'ecol-5.2'], refs: ['OpenStax §7.3', 'OEA: Hunting and gathering'],
          pic: 'Move a camp through a year of changing foods, water and travel costs, and choose when to gather in a crowd and when to scatter. Compare your round with the summer and winter life of Inuit groups that Mauss and Beuchat described in the 1900s.' },
        { num: '5.3', kind: 'Hypothesis', name: 'The original affluent society (contested)', deps: ['anthro-2.8', 'anthro-5.1'], refs: ['OEA: Hunting and gathering', 'Dyble et al. 2019'],
          pic: 'Start from work hours reported for Ju/’hoansi camps in the 1960s, then add cooking, tool repair, childcare and a dry year. Compare with time records from Agta camps that differ in farming, and decide which version of the claim survives.' },
        { num: '5.4', kind: 'Model', name: 'Sharing as insurance against bad days', deps: ['anthro-5.2', 'behav-1.4'], refs: ['OEA: Sharing'],
          pic: 'Hunt with a small chance of a large catch and choose how widely to share. Hungry days fall sharply with the first few partners and little after that; add shared bad weather, or a Maasai osotua partner far away, to see when a wide network helps.' },
        { num: '5.5', kind: 'Model', name: 'Herding on uncertain rain', deps: ['anthro-5.2'], refs: ['OpenStax §7.4'],
          pic: 'Move an invented herd over a dryland where rain falls in random patches. Compare a fenced ranch, a fixed calendar and free movement with negotiated access, then close one corridor and see how a drought turns into a collapse.' },
        { num: '5.6', kind: 'Model', name: 'Shifting cultivation and the fallow cycle', deps: ['anthro-5.1', 'demo-7.3'], refs: ['OpenStax §7.5'],
          pic: 'Clear, plant and rest plots in a forest map. With long fallows the soil recovers for generations; add people, lose land to a plantation or shorten the rest, and find the point where the same practice begins to wear the land down.' },
        { num: '5.7', kind: 'Phenomenon', name: 'Burning Country: fire as land care', deps: ['anthro-5.2'], refs: ['OpenStax ch. 19', 'OEA: Landscape'],
          pic: 'Light small cool-season fires or suppress them all in a model of desert spinifex, inspired by published work with Martu people in Western Australia. Compare patch sizes, lightning fires and lizard habitat, and see what a ban on burning does.' },
        { num: '5.8', alias: 'hydro-12.3', name: 'Water temples and rice terraces in Bali' },
        { num: '5.9', kind: 'Paper', name: 'Ritual Regulation of Environmental Relations',
          paper: { authors: 'Roy A. Rappaport', year: 1967, title: 'Ritual Regulation of Environmental Relations among a New Guinea People', venue: 'Ethnology 6 (1): 17–30', doi: '10.2307/3772735' },
          introduces: [], deps: ['anthro-5.6'], refs: [],
          pic: 'Run the pig cycle of the Tsembaga Maring as a feedback loop: herds grow, gardens suffer, a festival resets the herd. Remove the ritual rule and see what changes, then ask what evidence would show that the system really keeps a balance.' },
        { num: '5.10', kind: 'Hypothesis', name: 'The moral economy of the peasant (contested)', deps: ['anthro-5.4', 'behav-1.4'], refs: ['OEA: Farming', 'Eriksen: production'],
          pic: 'Choose seeds and contracts for an invented farm close to the hunger line. “Safety first” beats higher average income when one bad year is ruin; then switch to Popkin’s calculating peasant and find choices that both views predict.' },
        { num: '5.11', kind: 'Hypothesis', name: 'Why are some foods forbidden? (contested)', deps: ['anthro-1.7', 'anthro-5.1'], refs: ['OpenStax §14.2', 'Perspectives ch. 5'],
          pic: 'Set three explanations of food rules against each other: ecology, classification and group identity. Collect predictions for pork, beef, horse and insects, then open the dated evidence and see which explanation is forced to add excuses.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Gifts, money and exchange',
      summary: String.raw`Gifts make obligations, and money does not always buy everything. This chapter follows armshells around a ring of islands, copper and blankets through a feast, and brass rods across a forbidden border. It then joins a cane field to a cup of tea. It asks when an exchange creates a relation and when it ends one. It also tests the old story that money grew out of barter.`,
      items: [
        { num: '6.1', kind: 'Concept', name: 'The obligation to return', deps: ['anthro-1.7', 'behav-6.5'], refs: ['OEA: Gifts', 'OpenStax §7.6'],
          pic: 'Give, accept, refuse or repay in a circle of invented friends. Pay back at once with the exact sum and the tie cools; wait, add a little or refuse, and see how timing and size turn the same object into a gift, a loan or an insult.' },
        { num: '6.2', kind: 'Paper', name: 'Essai sur le don (The Gift)',
          paper: { authors: 'Marcel Mauss', year: 1925, title: 'Essai sur le don. Forme et raison de l’échange dans les sociétés archaïques', venue: 'L’Année sociologique, nouvelle série 1 (1923–1924)', url: 'https://fr.wikisource.org/wiki/Essai_sur_le_don' },
          introduces: ['anthro-6.1'], deps: [], refs: ['OEA: Gifts'],
          pic: 'Put Mauss’s cases side by side and test each for the three duties to give, to receive and to return. Then read three translations of the words of the Māori scholar Tamati Ranapiri on the hau and see how the theory leans on one of them.' },
        { num: '6.3', kind: 'Concept', name: 'Generalised, balanced and negative reciprocity', deps: ['anthro-6.1'], refs: ['OpenStax §7.6', 'Perspectives ch. 6'],
          pic: 'Place twelve exchanges, from feeding a child to haggling with a stranger, on a map of social distance and expected return. Move a cousin to a far town and see which exchanges shift, then find cases of cold bargains between close kin.' },
        { num: '6.4', kind: 'Phenomenon', name: 'The kula ring', deps: ['anthro-6.1', 'anthro-2.1'], refs: ['OpenStax §7.6', 'Eriksen: exchange'],
          pic: 'Sail between partner islands of the Massim, sending shell necklaces clockwise and armshells the other way. Hold a famous shell too long and lose trust; use the map in Argonauts (Project Gutenberg) and find what ordinary trade travels in the same canoes.' },
        { num: '6.5', kind: 'Paper', name: 'Kula; the Circulating Exchange of Valuables',
          paper: { authors: 'B. Malinowski', year: 1920, title: 'Kula; the Circulating Exchange of Valuables in the Archipelagoes of Eastern New Guinea', venue: 'Man 20: 97–105', doi: '10.2307/2840430' },
          introduces: ['anthro-6.4'], deps: ['anthro-2.1'], refs: [],
          pic: 'Rebuild the ring from the paper’s separate reports of who gives what to whom. No sailor in the account sees the whole circle; add reports one by one and find when the pattern appears, then mark women’s wealth, which later studies brought in.' },
        { num: '6.6', kind: 'Phenomenon', name: 'The potlatch: rank through giving', deps: ['anthro-6.1'], refs: ['OEA: Feasting', 'OpenStax §7.6'],
          pic: 'Act as host among invented houses and choose which names, rights and goods to give before witnesses. Then read the Canadian ban of 1885–1951 beside Kwakwaka’wakw accounts, and compare “waste” with what the law tried to destroy.' },
        { num: '6.7', kind: 'Concept', name: 'Spheres of exchange', deps: ['anthro-6.3', 'macro-5.1'], refs: ['OEA: Money', 'Eriksen: exchange'],
          pic: 'Trade in three Tiv spheres of the early 1900s: food, prestige goods such as brass rods and cloth, and marriage rights. Swaps inside a sphere are easy and swaps across are shameful or grand; add coins that buy everything and watch the walls fall.' },
        { num: '6.8', kind: 'Paper', name: 'Some Principles of Exchange and Investment among the Tiv',
          paper: { authors: 'Paul Bohannan', year: 1955, title: 'Some Principles of Exchange and Investment among the Tiv', venue: 'American Anthropologist 57 (1): 60–70', doi: '10.1525/aa.1955.57.1.02a00080' },
          introduces: ['anthro-6.7'], deps: ['anthro-6.3'], refs: [],
          pic: 'Sort the paper’s reported exchanges into “conveyance” inside a sphere and “conversion” between spheres. Score who gains prestige in each, then add later evidence of long-distance trade and see whether the borders were ever so firm.' },
        { num: '6.9', kind: 'Hypothesis', name: 'Did money grow out of barter? (contested)', deps: ['anthro-6.3', 'macro-5.1'], refs: ['OEA: Money', 'OEA: Debt'],
          pic: 'Run an invented village first with spot barter, then with remembered credit, then with tax tokens. Compare how often trade fails, and match each story to dated evidence such as Mesopotamian accounts, cowries and Yap stone money.' },
        { num: '6.10', kind: 'Concept', name: 'Following one commodity: sugar and the cup of tea', deps: ['anthro-6.7', 'bighist-7.7'], refs: ['OEA: Commodity and supply chains', 'Mintz 1985'],
          pic: 'Join the cane field worked by enslaved people in the Caribbean to the tea table of an English mill town, card by card, after Sidney Mintz. Change a duty, a ban or a fashion at one end and trace what happens at the other; then build the chain of something in your own kitchen and mark the links you cannot name.' },
        { num: '6.11', kind: 'Concept', name: 'Demand sharing', deps: ['anthro-5.4', 'anthro-6.3'], refs: ['OEA: Sharing', 'Peterson 1993'],
          pic: 'In an invented camp nobody offers, but anybody may ask. Decide what to show, hide or give, and see that equality can rest on the right to ask and not on kind offers; compare with a camp in which only giving is allowed.' },
        { num: '6.12', kind: 'Concept', name: 'Is the economy a separate thing? (contested)', deps: ['anthro-6.3'], refs: ['OpenStax §7.1', 'Eriksen: exchange'],
          pic: 'Explain the same three choices, a wedding feast, a regular customer’s price and unpaid harvest help, once by scarce means and once by social duties. Score what each view leaves unexplained, as the two sides did in the 1960s debate.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Power, order and rank',
      summary: String.raw`Many societies have kept order without kings, police or courts. This chapter lets you settle feuds, level proud hunters and hand power from one age class to the next. Then it turns to states, which must first make people countable, and to harm that no single person did. It treats the famous typologies as tools with a colonial past.`,
      items: [
        { num: '7.1', kind: 'Model', name: 'Segmentary lineages: allies depend on the enemy', deps: ['anthro-3.4', 'soc-2.12'], refs: ['OpenStax §8.2', 'Eriksen: politics'],
          pic: 'Start a quarrel between any two people in a branching lineage and see who joins which side. Brothers who fight today unite against cousins tomorrow; add marriage ties and neighbours, and see the tidy model that Evans-Pritchard drew for the Nuer blur.' },
        { num: '7.2', kind: 'Concept', name: 'Band, tribe, chiefdom, state (contested)', deps: ['anthro-7.1', 'bighist-7.6'], refs: ['OpenStax §8.1', 'OEA: Tribe'],
          pic: 'Try to place dated cases in four boxes by size, rank, law and tax. The Haudenosaunee league, Plains camps that had police only in the hunting season and pastoral empires will not sit still; note what the word “tribe” did in colonial files.' },
        { num: '7.3', kind: 'Paper', name: 'Poor Man, Rich Man, Big-man, Chief',
          paper: { authors: 'Marshall D. Sahlins', year: 1963, title: 'Poor Man, Rich Man, Big-man, Chief: Political Types in Melanesia and Polynesia', venue: 'Comparative Studies in Society and History 5 (3): 285–303', doi: '10.1017/S0010417500001729' },
          introduces: [], deps: ['anthro-6.1', 'anthro-7.2'], refs: [],
          pic: 'Build a following by lending pigs and helping with marriages, then try the same as a chief by birth. The big man’s power stops where his debts stop; next plot later cases from Oceania and see how poorly the two regions separate.' },
        { num: '7.4', kind: 'Method', name: 'Settling a dispute without a court', deps: ['anthro-7.1'], refs: ['OpenStax §8.2', 'Eriksen: politics'],
          pic: 'Mediate an invented feud as a man of the earth might have done among the Nuer in the 1930s: you can talk, host and shame but not force. Balance cattle, honour and shared neighbours, and see why the ties across the feud make peace cheaper.' },
        { num: '7.5', kind: 'Phenomenon', name: 'Keeping leaders small', deps: ['anthro-6.11', 'behav-6.3'], refs: ['OEA: Egalitarianism', 'Boehm 1993'],
          pic: 'Bring home a huge catch and choose whether to boast. Neighbours may joke, ignore, move away or replace you; raise the cost of leaving or allow stored wealth, and find when a camp stops being able to hold its strongest member down.' },
        { num: '7.6', kind: 'Model', name: 'Age sets and the Oromo gada cycle', deps: ['anthro-7.2', 'demo-1.5'], refs: ['OEA: Democracy'],
          pic: 'Move classes of people through eight-year grades so that power changes hands on schedule. Sons must stand a fixed number of grades behind their fathers; add real birth spacing and watch some men become too old for their grade, as Asmarom Legesse showed.' },
        { num: '7.7', kind: 'Hypothesis', name: 'Sanskritisation: can a caste rise? (contested)', deps: ['anthro-7.2'], refs: ['Srinivas 1956', 'OpenStax §9.2'],
          pic: 'Let an invented local caste adopt the diet, rites and names of higher castes over generations, as M. N. Srinivas described. Then add land, votes and B. R. Ambedkar’s argument on closed marriage, and see whether a place has moved or the ladder itself.' },
        { num: '7.8', kind: 'Concept', name: 'Legibility: how states make people countable', deps: ['anthro-7.2'], refs: ['OEA: State', 'OEA: Metrics'],
          pic: 'Govern an invented valley with overlapping fields, shared forests and many names per person. Impose fixed surnames and a square land register: tax becomes easier, and some rights disappear from the map because no column exists for them.' },
        { num: '7.9', kind: 'Phenomenon', name: 'Everyday resistance and hidden transcripts', deps: ['anthro-7.8', 'soc-6.6'], refs: ['OEA: Resistance', 'OpenStax §8.5'],
          pic: 'Read what invented tenants say before the landlord and what they say at home, and code foot-dragging, gossip and flattery. A survey of public speech finds full consent; decide how much private talk you need before you may call an act resistance.' },
        { num: '7.10', kind: 'Event', name: 'Indirect rule and the Women’s War of 1929', deps: ['anthro-7.2', 'anthro-7.8'], refs: ['OEA: Colonialism / postcolonialism', 'OpenStax §8.1'],
          pic: 'Fill the post of “chief” in south-eastern Nigeria, where many Igbo communities had none, and add a count that looks like a tax on women. Follow the protest of 1929 on a map through the colonial inquiry and women’s testimony, and compare the two causes given.' },
        { num: '7.11', kind: 'Concept', name: 'Structural violence: harm without a culprit (contested)', deps: ['anthro-7.8', 'anthro-1.5'], refs: ['Farmer 2004', 'Galtung 1969'],
          pic: 'Give ten invented villagers the same infection and change only distance, land, wages and debt. Move the date of the story back, to the dam or the plantation, and see the list of causes grow, as in Paul Farmer’s work in Haiti; then test the critics’ worry that a cause so wide cannot be blamed or fixed.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Ritual, belief and healing',
      summary: String.raw`Ritual is something people do, and it can work on them whatever they privately think. This chapter takes ritual apart and rebuilds it. It follows explanations of misfortune from the inside, compares ways of reading myth and dirt, and walks with patients from one healer to the next. Some famous labels turn out to say more about the observers.`,
      items: [
        { num: '8.1', kind: 'Concept', name: 'What makes an action a ritual?', deps: ['anthro-1.7'], refs: ['OpenStax §13.4', 'MIT 21A.00'],
          pic: 'Turn washing your hands into a ritual by adding fixed order, repetition, special words and witnesses, one dial at a time. Say each time whether it is a ritual yet, then compare your turning point with three written definitions and find the act on which they disagree.' },
        { num: '8.2', kind: 'Model', name: 'Rites of passage and the time between', deps: ['anthro-8.1'], refs: ['OpenStax §13.4', 'Perspectives ch. 11'],
          pic: 'Cut a graduation, a wedding, a funeral and military training into leaving, being between and coming back. Stretch the middle stage and watch rank vanish and comradeship grow, in Victor Turner’s reading; then find a rite that will not split into three.' },
        { num: '8.3', kind: 'Paper', name: 'Les rites de passage',
          paper: { authors: 'Arnold van Gennep', year: 1909, title: 'Les rites de passage', venue: 'Émile Nourry, Paris' },
          introduces: ['anthro-8.2'], deps: ['anthro-1.8'], refs: [],
          pic: 'Shuffle cards of ceremonies grouped by theme, as older books had them, and regroup them by order of steps as Van Gennep did. A doorway, a birth and a new year suddenly fall together; test how many cards could be made to fit any three-part scheme.' },
        { num: '8.4', kind: 'Concept', name: 'Death as a journey: the second funeral', deps: ['anthro-8.2'], refs: ['Hertz 1907', 'OpenStax §13.4'],
          pic: 'Lay out burial, mourning, feast and return to work on a calendar for three published cases: Hertz’s Borneo sources, reburial in highland Madagascar and a one-week funeral in a European city. Move one step and see whose place in the group is left open. Drawn with signs only; no dead are shown.' },
        { num: '8.5', kind: 'Hypothesis', name: 'More danger, more magic? (contested)', deps: ['anthro-6.4', 'anthro-1.8'], refs: ['OEA: Magic'],
          pic: 'Fish the calm lagoon and the open sea of Malinowski’s Trobriand account and add rites as catch and danger vary. Then plan the comparison he did not make, counting rites, risks and stakes separately, and see which pattern would refute him.' },
        { num: '8.6', kind: 'Concept', name: 'Zande witchcraft: why here, why now?', deps: ['anthro-1.7', 'phil-8.11'], refs: ['OEA: Magic', 'Eriksen: modes of thought'],
          pic: 'A granary falls on the people resting under it. Termites explain how; build the second question, why these people at this hour, as Azande did in Evans-Pritchard’s 1930s account. Then see how a failed oracle can be explained without giving up the system, and find a similar move in science.' },
        { num: '8.7', kind: 'Method', name: 'Ifá: divination with 256 signs', deps: ['anthro-8.1', 'comb-1.6'], refs: ['OEA: Divination'],
          pic: 'Generate eight marks, single or double, and find the named figure (odù) among 16 times 16. Then see that chance only opens the talk: the babalawo recites verses and the client chooses what fits. Public verses only; restricted knowledge is named as such.' },
        { num: '8.8', kind: 'Concept', name: 'Dirt as matter out of place', deps: ['anthro-1.3', 'anthro-5.11'], refs: ['Oxford list: Douglas 1966', 'OpenStax ch. 13'],
          pic: 'Move shoes, soil, hair and soup around a house and mark when each becomes dirty. The object never changes, only its place; infer the hidden map of categories, then find dirt that Mary Douglas’s rule misses, such as germs.' },
        { num: '8.9', kind: 'Method', name: 'Reading myth as structure (contested)', deps: ['anthro-1.8', 'ling-2.3'], refs: ['OpenStax §13.3', 'Lévi-Strauss 1955'],
          pic: 'Cut a public-domain myth into events, lay them out in time and in columns of like and unlike, and look for a pair of opposites. Then sort the same cards by a rival pair of opposites: if both sortings look convincing, say what result would show either reading wrong.' },
        { num: '8.10', kind: 'Concept', name: 'Animism and Amazonian perspectivism', deps: ['anthro-1.7', 'anthro-3.10'], refs: ['OEA: Animism', 'Viveiros de Castro 1998'],
          pic: 'Switch the viewer from person to jaguar to peccary in the scheme that Eduardo Viveiros de Castro drew from Amazonian accounts. Each sees itself as human and the others as prey or predator; rewrite one hunting scene for each viewer, compare “many views of one nature” with his reverse claim, then mark what critics say one scheme for many peoples leaves out.' },
        { num: '8.11', kind: 'Paper', name: 'Deep Play: Notes on the Balinese Cockfight',
          paper: { authors: 'Clifford Geertz', year: 1972, title: 'Deep Play: Notes on the Balinese Cockfight', venue: 'Daedalus, Winter 1972', url: 'https://www.amacad.org/publication/daedalus/deep-play-notes-balinese-cockfight-1972' },
          introduces: [], deps: ['anthro-2.3', 'behav-1.4'], refs: ['OEA: Gambling'],
          pic: 'Compare the central even-money bets with the odds shouted round the ring, using invented matches without any animals shown. Vary status and stakes, see when money stops explaining the bet, and mark who speaks in the text and who is only described.' },
        { num: '8.12', kind: 'Phenomenon', name: 'Many healers, one patient: medical pluralism', deps: ['anthro-8.6', 'anthro-1.7'], refs: ['OEA: Medical pluralism', 'OpenStax §17.2'],
          pic: 'Guide an invented patient with a long illness between family care, clinic, herbalist and prayer, each with its price, waiting time and explanation. People mix them for good reasons; find the one combination that is dangerous, and the question a nurse must ask to hear of it.' },
        { num: '8.13', kind: 'Concept', name: '“Cargo cults”: a label under suspicion', deps: ['anthro-1.1', 'anthro-6.1'], refs: ['OEA: Cargo cults'],
          pic: 'Put a colonial report, a mission letter and later Melanesian accounts of the same kind of movement side by side. Replace the label with “tax protest”, “church” or “party” and see which facts come into view, then decide whether the word is worth keeping.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Speaking and classifying',
      summary: String.raw`To speak well is to know who may say what, to whom, and when to be silent. This chapter studies speech as action between people. It also studies how languages carve up plants, colours, space and feelings, and how a silenced language is brought back. The best cases show knowledge that outsiders first took for confusion.`,
      items: [
        { num: '9.1', kind: 'Method', name: 'The ethnography of speaking', deps: ['anthro-2.1', 'ling-6.9'], refs: ['OpenStax §6.3', 'Perspectives ch. 4'],
          pic: 'Take one joke, prayer or complaint and change the setting, the speakers, the aim, the tone or the channel one at a time. Fill Dell Hymes’s SPEAKING grid and find which slot turns a success into an offence.' },
        { num: '9.2', kind: 'Model', name: 'Forms of address: power and closeness', deps: ['anthro-9.1', 'ling-6.10'], refs: ['OpenStax §6.5'],
          pic: 'Choose tu or vous, a title, a name or a kin word for twelve pairs, then move the sliders for rank and closeness that Brown and Gilman proposed. Compare with the speech levels of Javanese, and find situations where any choice says too much.' },
        { num: '9.3', kind: 'Phenomenon', name: 'Left of the tree or north of the tree?', deps: ['ling-10.11'], refs: ['OpenStax §6.2', 'Haviland 1998'],
          pic: 'Memorise a row of toys, turn round and rebuild it. Did you keep left and right, or north and south as speakers of Guugu Yimithirr often do? Change the room, the window view and the instructions, and see how contested the step from words to thought is.' },
        { num: '9.4', kind: 'Hypothesis', name: 'Do feelings have the same names everywhere? (contested)', deps: ['anthro-1.11', 'ling-6.12'], refs: ['Jackson et al. 2019', 'Lutz 1988'],
          pic: 'Join two emotion words whenever one language uses a single word for both, with the open data of a 2019 study of 2,474 languages. The webs differ between families, yet pleasant and unpleasant stay apart; then place fago of Ifaluk, near love, pity and sadness, and see what a dot on a web leaves out.' },
        { num: '9.5', kind: 'Concept', name: 'Folk taxonomies: asking “what kinds are there?”', deps: ['anthro-2.5', 'graph-1.5.3a'], refs: ['Berlin, Breedlove & Raven 1973'], pic: 'Build a tree of living things from two questions only, “what kinds of … are there?” and “is this a kind of …?”, put to an invented group. Count its levels, then find the things that sit in two places and the classes made by use, food or taboo that no tree can hold.' },
        { num: '9.6', kind: 'Paper', name: 'Hanunóo Color Categories',
          paper: { authors: 'Harold C. Conklin', year: 1955, title: 'Hanunóo Color Categories', venue: 'Southwestern Journal of Anthropology 11 (4): 339–344', doi: '10.1086/soutjanth.11.4.3628909' },
          introduces: [], deps: ['anthro-1.7', 'ling-6.12'], refs: [],
          pic: 'Sort fresh, dry, shiny and faded things as well as flat colour chips into the four main Hanunóo words from Mindoro in the Philippines. Chips alone suggest a small colour list; add wetness and surface and the system becomes clear.' },
        { num: '9.7', kind: 'Paper', name: 'On Alternating Sounds',
          paper: { authors: 'Franz Boas', year: 1889, title: 'On Alternating Sounds', venue: 'American Anthropologist A2 (1): 47–54', doi: '10.1525/aa.1889.2.1.02a00040' },
          introduces: [], deps: ['ling-1.13', 'ling-2.2'], refs: [],
          pic: 'Write down an unfamiliar sound several times and see your spelling wobble between two letters you know. Swap roles so that a foreign listener writes your words, and find that the “alternating” sound was in the listener, not in the language.' },
        { num: '9.8', kind: 'Phenomenon', name: 'Code-switching and ideas about “good” speech', deps: ['anthro-9.1', 'ling-8.12'], refs: ['OpenStax §6.5', 'Perspectives ch. 4'],
          pic: 'Follow an invented speaker through home, market, school and court and choose the language of each line. Then rate the same voice under two labels and see the judgement move with the label, though the sound has not changed.' },
        { num: '9.9', kind: 'Phenomenon', name: 'Waking a language up', deps: ['anthro-9.8', 'ling-9.11'], refs: ['OpenStax ch. 19', 'Perspectives ch. 4'], pic: 'Bring back a language with no fluent speakers left, from old documents and recordings, in an invented community: spend a small budget on a dictionary, classes, evenings at home or a school. Compare with dated records of Wôpanâak and of Hawaiian Pūnana Leo, and find what a dictionary alone cannot do.' },
        { num: '9.10', kind: 'Method', name: 'Translating a word that has no match', deps: ['anthro-1.7', 'anthro-2.3'], refs: ['OpenStax ch. 6', 'OEA: Values'], pic: 'Follow mana from Codrington’s book of 1891 into later theory in five dated sentences, trying one English word, a gloss and the untranslated word each time. Score what each loses, and see how a word from Oceania became a general theory that its own speakers might not recognise.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Things, bodies and skill',
      summary: String.raw`Objects have makers, careers and disputes. This chapter follows things from hand to hand to museum shelf and asks what a display makes us believe. It reads knots, houses, tables and postures as forms of knowledge, and asks how a taste learnt early comes to feel like nature.`,
      items: [
        { num: '10.1', kind: 'Concept', name: 'The biography of an object', deps: ['anthro-6.7'], refs: ['Kopytoff 1986', 'OpenStax §2.6'],
          pic: 'Move one carved stool through gift, use, sale, theft, collection and copy, and write its label at each stop. Its price jumps while its meaning narrows; find the moments when an owner, a maker or a state could claim it.' },
        { num: '10.2', kind: 'Concept', name: 'Arranging a museum: by type or by people', deps: ['anthro-1.5', 'anthro-10.1'], refs: ['OEA: Anthropology museums and museum anthropology'],
          pic: 'Hang the same thirty open-access objects first by function from simple to complex, then by the community that used them. Ask visitors what each room says: the first tells a story of progress nobody wrote down, the second one of closed peoples.' },
        { num: '10.3', kind: 'Paper', name: 'Museums of Ethnology and Their Classification',
          paper: { authors: 'Franz Boas', year: 1887, title: 'Museums of Ethnology and Their Classification', venue: 'Science ns-9 (228): 587–589', doi: '10.1126/science.ns-9.228.587.b' },
          introduces: ['anthro-10.2'], deps: ['anthro-1.8'], refs: [],
          pic: 'Take sides in the 1887 exchange with Otis T. Mason and J. W. Powell. Rattles look alike in a case but were made for different ends; give each object a purpose card and see when “like effects” stop proving like causes.' },
        { num: '10.4', kind: 'Concept', name: 'Art or artefact? The net in the white room', deps: ['anthro-10.2', 'anthro-1.7'], refs: ['Gell 1996', 'OpenStax §16.1'],
          pic: 'Hang a drawn Zande hunting net in a white room, a crowded case and a workshop, and write a label for each, as Susan Vogel’s New York exhibition did in 1988. Watch the same thing pass for art, specimen or tool; then try three definitions of art on it and on a painting.' },
        { num: '10.5', kind: 'Paper', name: 'Khipu Accounting in Ancient Peru', paper: { authors: 'Gary Urton and Carrie J. Brezine', year: 2005, title: 'Khipu Accounting in Ancient Peru', venue: 'Science 309 (5737): 1065–1067', doi: '10.1126/science.1113426' }, introduces: [], deps: ['tech-3.9', 'anthro-1.7', 'elem-2.5'], refs: ['Open Khipu Repository'], pic: 'Read base-ten knots on cords drawn after the Puruchuco khipu, then hunt for groups of values that add up to values on another khipu. Shuffle the cords to learn how often chance alone gives such sums, and guess what the three knots that open some khipu might name.' },
        { num: '10.6', kind: 'Concept', name: 'Reading a house', deps: ['anthro-4.8', 'anthro-8.8'], refs: ['OEA: House and home', 'OEA: Architecture'],
          pic: 'Place fire, guests, elders, animals and altar in a Mongolian ger, a Kabyle house from Bourdieu’s account and your own flat. Infer rules of age, gender and honour from who sits where, then move one family to a tower block and see which rules travel.' },
        { num: '10.7', kind: 'Concept', name: 'Techniques of the body', deps: ['anthro-4.8', 'anthro-1.7'], refs: ['OpenStax ch. 3', 'OEA: Dance'],
          pic: 'Compare ways to squat, carry a load, swim, sleep and walk, drawn from published descriptions. Sort each into anatomy, training and prestige, as Marcel Mauss asked in the 1930s, and find one “natural” posture that you had to learn.' },
        { num: '10.8', kind: 'Concept', name: 'Habitus: taste that feels like nature', deps: ['anthro-10.7', 'anthro-4.8'], refs: ['Bourdieu 1979', 'OpenStax §9.1'],
          pic: 'Guess an invented person’s music, meals and posture from a childhood, then check against an invented survey. Raise the income without changing the upbringing and see what stays; next find the rebels, whom Pierre Bourdieu’s idea has to explain away or leave room for.' },
        { num: '10.9', kind: 'Phenomenon', name: 'Eating together: who sits, who serves, who waits', deps: ['anthro-5.11', 'anthro-8.8'], refs: ['OpenStax §14.3', 'OEA: Feasting'],
          pic: 'Seat eight invented guests by age, rank, gender, faith and quarrel, and choose one shared dish or eight plates. See ties made and people shut out by the same table; change one rule, as when caste barriers to shared meals were challenged in India, and see who gains a seat.' },
        { num: '10.10', kind: 'Method', name: 'Invented twice or passed on?', deps: ['anthro-1.9', 'bighist-5.5'], refs: ['Eriksen: comparison', 'OpenStax ch. 3'],
          pic: 'Given two similar tools or games far apart, weigh shared arbitrary details, dates and possible routes. See that a useful shape proves little and an odd useless detail proves much, then test the method on real cases such as the sweet potato in Polynesia.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Race and ethnicity as social categories',
      summary: String.raw`Human bodies vary, but the boxes called races were drawn by people, laws and forms. This chapter shows the boxes changing while the people stay the same. It pairs the genetics of variation with early Black scholarship that refuted racial ranking. Then it follows ethnic borders: how they last, and how states and wars harden them.`,
      items: [
        { num: '11.1', kind: 'Concept', name: 'Race as a social category', deps: ['anthro-1.3', 'anthro-1.7'], refs: ['OEA: Race and racism', 'Perspectives ch. 9'],
          pic: 'Carry one invented family through the official rules of the United States, Brazil and apartheid South Africa at stated dates. Their category changes at the border or in the next decade, and with it school, vote or marriage; the effects are real though the boxes are made.' },
        { num: '11.2', kind: 'Phenomenon', name: 'A colour in your own words: Brazil’s open question', deps: ['anthro-11.1', 'anthro-2.5'], refs: ['OEA: Race and racism', 'IBGE: PNAD 1976'], pic: 'Merge the more than 130 colour words that people gave in Brazil’s 1976 survey into the few official boxes, and see which words have no clear place. Then let the interviewer decide and not the person, and count who moves.' },
        { num: '11.3', kind: 'Phenomenon', name: 'Human variation comes in gradients', deps: ['popgen-7.6', 'anthro-11.1'], refs: ['OpenStax §4.4', 'Perspectives ch. 9'],
          pic: 'Walk along a transect through published skin-reflectance, blood-group and sickle-cell maps and try to draw a border. Each trait changes slowly and in its own direction, so a line drawn with one trait fails for the next.' },
        { num: '11.4', kind: 'Paper', name: 'The Apportionment of Human Diversity',
          paper: { authors: 'R. C. Lewontin', year: 1972, title: 'The Apportionment of Human Diversity', venue: 'Evolutionary Biology 6: 381–398', doi: '10.1007/978-1-4684-9063-3_14' },
          introduces: [], deps: ['popgen-7.1', 'popgen-1.10', 'anthro-11.1'], refs: [],
          pic: 'Split diversity at one gene after another into parts within and between groups; most of it lies within. Then combine many genes and see that ancestry can still be guessed, and work out why both facts hold and neither supports a ranking.' },
        { num: '11.5', kind: 'Paper', name: 'De l’égalité des races humaines',
          paper: { authors: 'Anténor Firmin', year: 1885, title: 'De l’égalité des races humaines (Anthropologie positive)', venue: 'Librairie Cotillon, F. Pichon successeur, Paris', url: 'https://archive.org/details/Antnor1885Bnf30437548r' },
          introduces: [], deps: ['anthro-11.1'], refs: ['OEA: Anti-Blackness'],
          pic: 'Take the skull measures that Firmin reprinted from the leading racial science of his day and try to rank the groups. As the Haitian scholar showed, orders clash from one measure to the next; choose the measure and you choose the winner.' },
        { num: '11.6', alias: 'anat-11.11', name: 'Boas measures the children of immigrants, 1908–1911' },
        { num: '11.7', kind: 'Model', name: 'Rules of descent: one drop and blood quantum', deps: ['anthro-3.4', 'anthro-11.1'], refs: ['OpenStax §9.2', 'Perspectives ch. 9'],
          pic: 'Let one invented population marry across a line for six generations under two rules of membership. “One drop” makes a group grow and a minimum fraction makes it vanish, from the same births; compare with rules by lineage, residence or community vote.' },
        { num: '11.8', kind: 'Concept', name: 'Ethnic boundaries', deps: ['anthro-1.3', 'soc-2.9'], refs: ['OEA: Ethnicity', 'Eriksen: ethnicity'],
          pic: 'Let two invented groups trade, marry and copy each other’s food and songs. Their contents mix, yet a few chosen signs keep the border alive; remove a sign, let some people change sides, and find what it takes for the line itself to go.' },
        { num: '11.9', kind: 'Paper', name: 'Ethnic Groups and Boundaries',
          paper: { authors: 'Fredrik Barth (ed.)', year: 1969, title: 'Ethnic Groups and Boundaries: The Social Organization of Culture Difference', venue: 'Universitetsforlaget, Bergen–Oslo' },
          introduces: ['anthro-11.8'], deps: ['anthro-3.4'], refs: ['OEA: Ethnicity'],
          pic: 'Move Pashtun households between valleys as in Barth’s own chapter: the same people live differently and stay Pashtun, until honour cannot be kept and some become Baluch. Decide which of your lists, of customs or of claims, predicts the switch.' },
        { num: '11.10', kind: 'Phenomenon', name: 'How identity papers harden a border', deps: ['anthro-7.8', 'anthro-11.8'], refs: ['OEA: Colonialism / postcolonialism', 'OpenStax §8.1'],
          pic: 'Use a model of Rwanda in which cattle, office and marriage could once move a family between Hutu and Tutsi, then print the category on cards, as Belgian rule did in the 1930s. Mobility stops; dated sources show why historians still argue how fluid it was before.' },
        { num: '11.11', kind: 'Paper', name: 'The Ideology of ‘Tribalism’',
          paper: { authors: 'Archie Mafeje', year: 1971, title: 'The Ideology of ‘Tribalism’', venue: 'The Journal of Modern African Studies 9 (2): 253–261', doi: '10.1017/S0022278X00024927' },
          introduces: [], deps: ['anthro-7.2', 'anthro-11.8'], refs: ['OEA: Tribe'],
          pic: 'Rewrite invented news items by swapping “tribal clash” for land, wages or party, and the same words for a European case. With the South African scholar Archie Mafeje, find what the word explains, what it hides and whom it serves.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'A discipline and its debts',
      summary: String.raw`Anthropology grew up inside empires, and its archives show it. This chapter opens those archives: ladders of progress, exhibitions of living people, assistants without credit, and scholars in war. It then follows people who turned the old records to their own use. The last lessons are practical: who owns knowledge, who may see it, and how to work together from the start.`,
      items: [
        { num: '12.1', kind: 'Hypothesis', name: 'The ladder of progress (rejected)', deps: ['anthro-1.1', 'anthro-1.9'], refs: ['OpenStax §8.1', 'Morgan, Ancient Society'],
          pic: 'Place peoples on Lewis Henry Morgan’s steps from “savagery” to “civilisation” with his own tests in Ancient Society (Project Gutenberg). He put most Polynesians low, in “middle savagery”, for want of the bow; swap his test for ocean voyaging or irrigated fields and the order turns over, which shows what the ladder really measured.' },
        { num: '12.2', kind: 'Event', name: 'Torres Strait 1898, and Mabo 1992', deps: ['anthro-3.2', 'anthro-12.1', 'law-8.6'], refs: ['Mabo documentary evidence', 'Eriksen: history'], pic: 'Follow one kind of record, the Meriam genealogies written down by Rivers, from the Cambridge expedition to the land claim of Eddie Koiki Mabo and other Meriam plaintiffs. Test with an invented tree how a line of holders is argued, and ask who gained from the notes in 1898 and who in 1992.' },
        { num: '12.3', kind: 'Phenomenon', name: 'People on display at world’s fairs', deps: ['anthro-10.2', 'anthro-12.1'], refs: ['OEA: Photography', 'OpenStax ch. 19'],
          pic: 'Read a ground plan, a guidebook text and later testimony on the 1904 fair in St Louis, with no images of the people shown. Follow the visitor’s path and see how order and labels taught a ranking; then add contracts, protests and deaths that the guide left out.' },
        { num: '12.4', kind: 'Concept', name: 'Salvage and the “ethnographic present”', deps: ['anthro-2.2', 'anthro-2.11'], refs: ['OEA: History', 'OpenStax ch. 19'],
          pic: 'Edit an old account in two ways: hide the radio, the mission and the wage work, or put them back with dates. The timeless version looks purer and explains less; mark every present tense that should be a past one.' },
        { num: '12.5', kind: 'Phenomenon', name: 'Co-authors in the shadows', deps: ['anthro-2.9', 'anthro-6.6'], refs: ['Bard Graduate Center: Boas and Hunt', 'OEA: Writing anthropology'],
          pic: 'Trace who did what in the 1897 book on the Kwakwaka’wakw by Franz Boas: George Hunt’s notes, translations, purchases and decades of corrections. Assign the credit by modern authorship rules, then do the same for Ella Deloria’s Dakota work.' },
        { num: '12.6', kind: 'Phenomenon', name: 'Studying one’s own society', deps: ['anthro-2.9', 'anthro-1.7'], refs: ['OpenStax ch. 19', 'Eriksen: fieldwork'],
          pic: 'Plan a village study as an outsider and as a returning child, in the footsteps of Fei Xiaotong in Kaixiangong, Jomo Kenyatta on the Gikuyu and M. N. Srinivas in Rampura. Compare what each gains and risks, and find why “insider” also needs a question mark.' },
        { num: '12.7', kind: 'Event', name: 'Scientists as spies: Boas’s letter of 1919', deps: ['anthro-2.10'], refs: ['Perspectives ch. 19', 'OpenStax ch. 20'],
          pic: 'Decide a run of dated cases: spying under cover of research, wartime analysis from libraries, advice to armies in the field. Apply the codes of the time and of today, see that Boas was censured in 1919 and cleared only in 2005, and state your own line.' },
        { num: '12.8', kind: 'Paper', name: 'Decolonizing Methodologies',
          paper: { authors: 'Linda Tuhiwai Smith', year: 1999, title: 'Decolonizing Methodologies: Research and Indigenous Peoples', venue: 'Zed Books, London and New York; University of Otago Press, Dunedin' },
          introduces: [], deps: ['anthro-2.9', 'anthro-2.10'], refs: ['OpenStax ch. 19'],
          pic: 'Send one invented proposal through the kind of questions that the Māori scholar Linda Tuhiwai Smith asks: whose research is it, who will benefit, who carries it out, who keeps the results? Change one answer and see the whole design move.' },
        { num: '12.9', alias: 'db-12.14', name: 'CARE: Indigenous data governance' },
        { num: '12.10', kind: 'Phenomenon', name: 'The project that misread the village', deps: ['anthro-2.4', 'anthro-7.8'], refs: ['Ferguson 1990', 'OEA: Colonialism / postcolonialism'],
          pic: 'Plan a livestock scheme for an invented highland district, a case modelled on James Ferguson’s study of Lesotho in the 1970s and 1980s. Your report says “isolated farmers”; interview households, find miners’ wages and cattle kept as a pension, and redesign the plan or advise against it.' },
        { num: '12.11', kind: 'Event', name: 'The G’psgolox pole goes home', deps: ['anthro-10.1', 'anthro-12.9'], refs: ['CGU: Cultural property disputes', 'OEA: Anthropology museums and museum anthropology'],
          pic: 'Negotiate the return of the Haisla pole that was removed around 1929 and held in Stockholm. Balance title, new copies, a climate-controlled hall and the custom of letting old poles decay; then compare your deal with the return of 2006 and the later choice of the chief’s family to let the pole decay in the forest it came from.' },
        { num: '12.12', kind: 'Method', name: 'Counter-mapping', deps: ['anthro-7.8', 'anthro-12.8', 'geog-7.1'], refs: ['OEA: Landscape', 'Aporta: Inuit trails'],
          pic: 'Add trails, place names and seasonal sea ice to an empty-looking official map, inspired by atlas work with Inuit communities. The blank fills up and claims change; then choose which places to blur or leave off, since a map can also expose them.' },
        { num: '12.13', kind: 'Paper', name: 'Our Sea of Islands',
          paper: { authors: 'Epeli Hau‘ofa', year: 1994, title: 'Our Sea of Islands', venue: 'The Contemporary Pacific 6 (1): 148–161', url: 'https://hdl.handle.net/10125/12960' },
          introduces: [], deps: ['anthro-1.1', 'geog-4.4'], refs: [],
          pic: 'Draw Oceania first as land area and national borders, then as voyages, kin, remittances and shared sea. Tiny far islands become a wide connected world, as the Tongan writer argued; test which figures in an aid report depend on the first drawing.' },
      ],
    },
  ],
};
