// Syllabus — Historical Method and World History (curated course; see collection.js for references)
//
// Sources consulted (research pass, December 2026):
//   Textbooks and handbooks
//   - Tosh & Lang, The Pursuit of History, 8e (Routledge, © 2027). Chapter list read on the publisher’s page: 1 History,
//     historians and story; 2 Historical awareness; 3 Memory and the spoken word; 4 The uses of history; 5 Mapping the field;
//     6 The historian’s sources; 7 Using the sources; 8 Writing history; 9 The limits of historical knowledge; 10 History and
//     social theory; 11 Cultural evidence; 12 Facts, counterfactuals and fiction; 13 History of all, for all; 14 Public history
//     in the digital age. “Tosh & Lang ch. n” below means this edition; earlier editions number differently.
//     https://www.routledge.com/The-Pursuit-of-History-Aims-Methods-and-New-Directions-in-the-Study-of-History/Tosh-Lang/p/book/9781041387763
//   - Howell & Prevenier, From Reliable Sources (Cornell 2001): only the publisher’s description could be read, not the table
//     of contents, so it is cited by book. https://www.cornellpress.cornell.edu/book/9780801485602/from-reliable-sources/
//   - Langlois & Seignobos, Introduction to the Study of History (1898, English translation; public domain), cited by book.
//     https://archive.org/details/histintroduction00languoft
//   - OpenStax, World History vol. 1, ch. 1 outline (1.1 Developing a Global Perspective, 1.2 Primary Sources, 1.3 Causation
//     and Interpretation in History): https://openstax.org/books/world-history-volume-1/pages/1-introduction
//   - UNESCO General History of Africa, vol. I, Methodology and African Prehistory (ed. Ki-Zerbo, 1981): existence and scope
//     checked; the full contents page could not be fetched. https://en.wikipedia.org/wiki/General_History_of_Africa
//   Courses
//   - MIT 21H.390 Theories and Methods in the Study of History (Mutongi, Fall 2022), calendar: archive, good questions, theory,
//     a midwife’s diary, environment, conceptual history (Japan), oral sources (Nairobi), commemoration and truth commissions.
//     https://ocw.mit.edu/courses/21h-390-theories-and-methods-in-the-study-of-history-fall-2022/pages/calendar
//   - MIT 21H.931 Seminar in Historical Methods (McCants, Spring 2004):
//     https://ocw.mit.edu/courses/21h-931-seminar-in-historical-methods-spring-2004/
//   - The syllabuses of Johns Hopkins AS.100.293 and UW–Madison HIST 201 refused download and were seen only as search summaries.
//   Second pass (independent check): contents compared with two lists the first pass had not used.
//   - Brown & Shannon, Going to the Source, 5e (Macmillan), chapter lists of both volumes, one kind of source per chapter
//     (images, notices, diaries, songs, court records, photographs, newspapers, oral histories, cartoons):
//     https://store.macmillanlearning.com/us/product/Going-to-the-Source-Volume-I-To-1877/p/1319105971
//   - University of Florida HIS 6061 Introduction to Historiography (Matytsin, Fall 2025), weekly topics (role of the historian,
//     the footnote, macrohistory, microhistory, intellectual history, gender, postcolonialism, objectivity, limits of knowledge):
//     https://history.ufl.edu/wp-content/uploads/sites/113/2025/08/HIS-6061-Introduction-to-Historiography-A.-Matytsin.pdf
//     Added from them: 1.12, 1.13, 2.9, 2.10, 2.12, 5.11, 9.12. Added for regional balance: 11.11, 11.12.
//   Encyclopedias and lists
//   - SEP, “Philosophy of History and Historiography” (Kuukkanen, November 2026; contents read):
//     https://plato.stanford.edu/entries/history/
//   - Wikipedia, “Historical method” (Garraghan’s six questions, oral tradition, inference to the best explanation, statistical
//     inference), and the pages of the single cases, used to check dates and figures.
//   - Oral History Association, best practices: https://oralhistory.org/best-practices/
//   Open sources for the views (reachable on the day of research unless noted): Digital Florentine Codex (florentinecodex.getty.edu),
//     Veritable Records of Joseon (sillok.history.go.kr), Martha Ballard’s diary (dohistory.org), Colonial Frontier Massacres
//     (c21ch.newcastle.edu.au/colonialmassacres), Digital Benin (digitalbenin.org), TRC of South Africa (justice.gov.za/trc),
//     WPA narratives, South Carolina part 2 (gutenberg.org/ebooks/21508; both interviews of item 6.4 were read there).
//
// Landmark works (kind 'Paper'): articles checked against Crossref (api.crossref.org); books without a DOI against an
//   archive.org library record, given as url. Three notes. The Mabillon record is for the 1709 edition of the 1681 book. Portelli’s
//   Trastulli essay (1991 collection) develops the case named in 6.8; the 1981 article sets out the method. Cambridge’s record for
//   Hobsbawm & Ranger is the 2012 reissue of the 1983 book.
//
// Gaps filled after the comparison: anachronism and diplomatics, calendars and calendar conversion (hardly taught in the
//   textbooks), dependent witnesses, argument from silence, news lag, telescoping in oral tradition, archives found by accident,
//   process-tracing tests, the names given to events, historical evidence in court.
// Hand-offs (cited, not repeated): radiocarbon → geol; tree rings → bighist; Bayes and likelihood → phil; stylometry and
//   decipherment → ling; causal inference → causal; sampling bias → epi; population models and grand cycles → bighist.
// Left out because other new collections plan them: Rapa Nui, Great Zimbabwe (archaeology); Tupaia’s chart (oceanography);
//   Fenton’s cannonballs (media, design); excavation, seriation, Harris matrix, radiocarbon chronologies (archaeology);
//   family trees of manuscripts, provenance and original order, appraisal, fact-checking, archives moved by empires (media); prices,
//   wages, railways, the slave trade in numbers (economic history); reading khipu knots, kinship, repatriation (anthropology); the
//   July 1914 crisis, causes of war, Rwanda (international relations); Waitangi and Delgamuukw (law); scripture criticism (religion).
// Also left out: a survey of periods and dynasties (a timeline is not an activity), and schools of historiography as a list of
//   names. Community care: closed or secret traditions are not used; frontier violence and slavery are shown through documents,
//   with counts and names, never as a game with victims. Item 11.7 needs a warning for First Nations readers.
export default {
  collection: 'hist',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'What can we know about the past?',
      summary: String.raw`The past is gone; what we have are traces and the stories people made from them. This chapter separates the two. You learn to ask a question that evidence can answer, to tell a fact from an inference, and to notice when today’s ideas slip into yesterday’s world. You also meet people who kept the past in very different ways: Lakota winter counts, Chinese court historians, West African griots.`,
      items: [
        { num: '1.1', kind: 'Model', name: 'From what happened to what is written', deps: [], refs: ['Tosh & Lang ch. 1', 'Howell & Prevenier'],
          pic: 'An invented village has one day of 200 events. Set who can write, what the weather destroys and what a historian looks for; then try to rebuild the day from the few traces that are left.' },
        { num: '1.2', kind: 'Concept', name: 'Primary or secondary? It depends on the question', deps: ['hist-1.1'], refs: ['OpenStax vol. 1 §1.2', 'Tosh & Lang ch. 6'],
          pic: 'Keep one book, Gibbon’s Decline and Fall (1776), and change the question. Decide each time if it is a primary or a secondary source, and find a question that flips your answer.' },
        { num: '1.3', kind: 'Concept', name: 'Evidence on purpose, evidence by accident', deps: ['hist-1.1'], refs: ['Langlois & Seignobos', 'Tosh & Lang ch. 6'],
          pic: 'Place an emperor’s own list of deeds (Augustus, Res Gestae), a birthday invitation from Vindolanda, a rubbish heap and a tax receipt on an axis from “meant for us” to “never meant to last”. See which questions each end answers better.' },
        { num: '1.4', kind: 'Method', name: 'Asking a question that sources can answer', deps: ['hist-1.2'], refs: ['MIT 21H.390 week 3'],
          pic: 'Start from “What was life like in old Cairo?” and narrow place, time, people and measure. A shelf of real source types lights up when the question becomes answerable, and goes dark when it becomes too narrow.' },
        { num: '1.5', kind: 'Concept', name: 'Fact, inference and interpretation', deps: ['hist-1.4'], refs: ['Tosh & Lang ch. 9', 'SEP §3'],
          pic: 'Colour each sentence of a short history paragraph as attested, inferred or judged. Then remove one source and watch which sentences lose their support.' },
        { num: '1.6', kind: 'Concept', name: 'Presentism: today’s eyes on yesterday’s world', deps: ['hist-1.5'], refs: ['Tosh & Lang ch. 2'],
          pic: 'Explain why a healer of 1650 refused a treatment, using only ideas you pick from a tray. The view marks the ideas that did not exist yet and asks for an explanation the healer could have understood.' },
        { num: '1.7', kind: 'Concept', name: 'Sentences nobody could have written at the time', deps: ['hist-1.5'], refs: ['Danto, Narrative Sentences (1962)', 'SEP §2'],
          pic: 'Slide the date of writing along a time axis. Sentences such as “the Thirty Years War began in 1618” switch on only when the later event is known; sort which sentences an eyewitness could have written.' },
        { num: '1.8', kind: 'Concept', name: 'Winter counts: one picture for one year', deps: ['hist-1.3'], refs: ['Winter count records described by Mallery (Smithsonian)'],
          pic: 'Lakota keepers and their communities chose one event to name each year. Line up published counts by the great meteor storm of November 1833, the year the stars fell, and see which years agree between bands and what each chose to remember.' },
        { num: '1.9', kind: 'Method', name: 'One feast in two chapters: Sima Qian’s Shiji', deps: ['hist-1.5'], refs: ['Sima Qian, Shiji 7 and 8'],
          pic: 'The banquet at Hongmen (206 BCE) stands in the chapters of both rivals, Xiang Yu and Liu Bang. Put the two tellings side by side, mark what each leaves out, and judge what splitting the story lets the historian say.' },
        { num: '1.10', kind: 'Event', name: 'The king who fell off his horse, Joseon 1404', deps: ['hist-1.3'], refs: ['Veritable Records of Joseon, Taejong, vol. 7'],
          pic: 'King Taejong fell while hunting and said: do not let the historian know. The record keeps the fall and the order. Change the rules (who may read the notes, who appoints the writer, when they are opened) and see which news would still reach us.' },
        { num: '1.11', kind: 'Paper', name: 'Introduction to the Study of History', paper: { authors: 'Ch. V. Langlois and Ch. Seignobos', year: 1898, title: 'Introduction to the Study of History', venue: 'English translation by G. G. Berry of Introduction aux études historiques (Paris, 1898)', url: 'https://archive.org/details/histintroduction00languoft' }, introduces: [],
          deps: ['hist-1.3', 'hist-1.5'], refs: ['Langlois & Seignobos'],
          pic: 'Turn the book’s chain of steps into a machine: find the document, test it, read it, take single facts, combine them. Send a real letter through it, skip one step of your choice, and see which mistake comes out at the end.' },
        { num: '1.12', kind: 'Concept', name: 'Fair or neutral? Choosing the facts (contested)', deps: ['hist-1.5', 'hist-1.6'], refs: ['Becker 1932', 'Tosh & Lang ch. 9'],
          pic: 'Tell an invented strike in six facts out of thirty. Compare your six with those chosen by the owner, a striker and a neighbour: all true, all different. Then look for choices that no honest teller could defend, and say what separates a point of view from a distortion.' },
        { num: '1.13', kind: 'Paper', name: 'Everyman His Own Historian', paper: { authors: 'Carl Becker', year: 1932, title: 'Everyman His Own Historian', venue: 'The American Historical Review 37 (2): 221–236', doi: '10.1086/ahr/37.2.221' }, introduces: [],
          deps: ['hist-1.12'], refs: ['Becker 1932'],
          pic: 'Becker’s Mr Everyman checks his notes to find out whom he owes for coal. Do the same with a drawer of invented slips: remember, look it up, find that memory was wrong, correct the record. Then name what a professional historian does that you did not.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Reading a source',
      summary: String.raw`A source answers only when you ask who made it, for whom, and why. This chapter practises slow reading on a clay tablet, letters, diaries, advertisements, trial reports, pictures and numbers. Words change their meaning and translations make choices, so the reader has to watch both. Often the most useful thing in a text is something its author did not mean to tell.`,
      items: [
        { num: '2.1', kind: 'Method', name: 'Six questions for any source', deps: ['hist-1.2'], refs: ['Howell & Prevenier', 'OpenStax vol. 1 §1.2'],
          pic: 'Question a clay tablet from Ur, in which Nanni complains to Ea-nāṣir about bad copper (about 1750 BCE). Uncover who, when, where, for whom, why and how it survived, one by one, and rewrite your judgement of the merchant after each answer.' },
        { num: '2.2', kind: 'Concept', name: 'The same news for two readers', deps: ['hist-2.1'], refs: ['Tosh & Lang ch. 7'],
          pic: 'Compare Columbus’s printed letter of 1493, written to win support, with the journal of the same weeks, which we know only through the summary by Las Casas. Match the passages and find what grows, shrinks or vanishes when the reader changes.' },
        { num: '2.3', kind: 'Phenomenon', name: 'Words that changed under the reader', deps: ['hist-2.1', 'ling-6.13'], refs: ['MIT 21H.390 week 8', 'Koselleck, Begriffsgeschichte and Social History (1982)'],
          pic: 'Read a sentence of 1700 with today’s meaning of “nice”, “science” or “revolution”, then with dated dictionary senses. Next follow how Meiji writers in Japan tried several words before shakai became “society”.' },
        { num: '2.4', kind: 'Method', name: 'Reading against the grain', deps: ['hist-2.1'], refs: ['Tosh & Lang ch. 7', 'Digitised newspaper advertisements, 1730s–1860s'],
          pic: 'Slaveholders printed notices to catch people who had fled. Code real public-domain notices for skills, languages, family ties and plans; a portrait of a person who resisted appears out of a text written to capture them.' },
        { num: '2.5', kind: 'Method', name: 'Perry’s ships seen from both sides', deps: ['hist-2.1'], refs: ['Tosh & Lang ch. 11'],
          pic: 'Put Japanese and American pictures of the landings of 1853 and 1854 next to each other. Tag faces, flags, guns and distances, and decide for each detail if it reports, flatters or repeats an older picture.' },
        { num: '2.6', kind: 'Method', name: 'Could the army have been that large?', deps: ['hist-2.1'], refs: ['Herodotus, Histories 7', 'Ibn Khaldun, Muqaddimah, introduction'],
          pic: 'Take the 1.7 million foot soldiers that Herodotus gives to Xerxes. Set marching width, speed, grain and water, see how long the column gets, and find the largest army your own assumptions allow.' },
        { num: '2.7', kind: 'Method', name: 'A diary read by counting: Martha Ballard', deps: ['hist-2.1', 'epi-2.9'], refs: ['MIT 21H.390 week 6', 'dohistory.org'],
          pic: 'The midwife Martha Ballard of Hallowell, Maine, kept a daily diary from 1785 to 1812. Build codes for births, weather, debts and visits, tag real entries, compare your tags with another reader’s, and watch a working life emerge from short lines.' },
        { num: '2.8', kind: 'Method', name: 'Every translation decides something', deps: ['hist-2.3'], refs: ['Kandahar bilingual inscription of Ashoka'],
          pic: 'Ashoka’s dhamma became eusebeia, piety, in the Greek text at Kandahar. Swap three English renderings of the same line and see which claim about the king each one would support.' },
        { num: '2.9', kind: 'Method', name: 'Words in court: who is speaking?', deps: ['hist-2.1', 'hist-2.4'], refs: ['Old Bailey Proceedings Online, 1674–1913', 'Going to the Source, vol. 1 ch. 7'],
          pic: 'A maid’s answer in a London trial reached print through a question, a shorthand writer, an editor and a printer. Peel a short theft case into these layers, colour each phrase by its likely owner, and collect what the witness lets slip about work, rooms and hours that nobody had asked about.' },
        { num: '2.10', kind: 'Method', name: 'The clock that vanished from the photograph', deps: ['hist-2.1', 'hist-2.5'], refs: ['E. S. Curtis, In a Piegan Lodge (published plate and earlier print)', 'Going to the Source, vol. 2 ch. 2'],
          pic: 'Edward Curtis photographed Little Plume and his son Yellow Kidney in their lodge; a clock between them is gone from the plate he published. Compare the two states, both in the public domain, mark what else may have been arranged, and write one caption for the picture he sold and one for the life it hid.' },
        { num: '2.11', kind: 'Paper', name: 'Clues and Scientific Method', paper: { authors: 'Carlo Ginzburg', year: 1980, title: 'Morelli, Freud and Sherlock Holmes: Clues and Scientific Method', venue: 'History Workshop Journal 9 (1): 5–36', doi: '10.1093/hwj/9.1.5' }, introduces: [],
          deps: ['hist-2.4', 'phil-8.12'], refs: ['Ginzburg 1980'],
          pic: 'Attribute unsigned paintings as Morelli did, first by the grand gesture, then by ears and fingernails. Compare your scores, and ask where a clue is evidence and where it only feels clever.' },
        { num: '2.12', kind: 'Paper', name: 'Meaning and Understanding in the History of Ideas', paper: { authors: 'Quentin Skinner', year: 1969, title: 'Meaning and Understanding in the History of Ideas', venue: 'History and Theory 8 (1): 3–53', doi: '10.2307/2504188' }, introduces: [],
          deps: ['hist-2.3', 'hist-1.6'], refs: ['Skinner 1969'],
          pic: 'Take one line from an old political tract and choose which dispute of its own day it was answering. Each choice turns the same words into a warning, a joke or a defence. Then spot the reader’s errors Skinner lists, such as praising an author for a doctrine that did not exist yet.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Genuine, altered or forged?',
      summary: String.raw`Before asking if a source tells the truth, ask if it is what it says it is. Script, paper, formulas and vocabulary all carry a date of their own. Famous frauds fell because one of these did not fit. Not every changed text is a fraud, though: later hands add, repair and update, and a restorer must say openly what is guessed.`,
      items: [
        { num: '3.1', kind: 'Method', name: 'Which test first? Outer and inner criticism', deps: ['hist-2.1'], refs: ['Langlois & Seignobos', 'Howell & Prevenier'],
          pic: 'Six invented documents arrive and you have a small budget. Choose between tests of ink, script, wording and content, each with a cost and an error rate, and find an order that catches the fakes without accusing the genuine letter.' },
        { num: '3.2', kind: 'Method', name: 'Hunting for the anachronism', deps: ['hist-3.1'], refs: ['Howell & Prevenier'],
          pic: 'Click every word, title, place name or object in an invented charter to see its first known date. The latest one sets the earliest possible date of the text; then test whether a late copyist could explain it instead.' },
        { num: '3.3', kind: 'Paper', name: 'On the Donation of Constantine', paper: { authors: 'Lorenzo Valla', year: 1440, title: 'De falso credita et ementita Constantini donatione', venue: 'Treatise, 1440; text and English translation by C. B. Coleman, The Treatise of Lorenzo Valla on the Donation of Constantine (New Haven, 1922)', url: 'https://archive.org/details/cu31924029363706' }, introduces: [],
          deps: ['hist-3.2'], refs: ['Coleman 1922'],
          pic: 'A fourth-century emperor seems to hand the West to the pope, and calls his officials satraps. Weigh Valla’s arguments from language, law and silence one by one, and see which of them would convince a reader who wanted the document to be true.' },
        { num: '3.4', kind: 'Method', name: 'Reading an old hand', deps: ['hist-2.1'], refs: ['Howell & Prevenier'],
          pic: 'Transcribe three lines of an English secretary hand letter by letter. Build your own alphabet from words you are sure of, use it on the doubtful ones, and compare a faithful transcript with a modernised one.' },
        { num: '3.5', kind: 'Method', name: 'Dating a page by its script and watermark', deps: ['hist-3.4'], refs: ['Howell & Prevenier'],
          pic: 'Match letter shapes and a paper mould’s mark to dated samples. Each match gives a range, not a year. Overlap them, then add the chance that old paper was used late or that an old scribe kept the style of youth.' },
        { num: '3.6', kind: 'Method', name: 'The anatomy of a charter', deps: ['hist-3.1'], refs: ['Mabillon 1681'],
          pic: 'Cut a charter into its parts: greeting, reasons, grant, threats, witnesses, date. Rebuild it from shuffled pieces, then find the forged one in a set of five because a formula belongs to another chancery.' },
        { num: '3.7', kind: 'Paper', name: 'De re diplomatica', paper: { authors: 'Jean Mabillon', year: 1681, title: 'De re diplomatica libri VI', venue: 'Paris, 1681 (the linked copy is the edition of 1709)', url: 'https://archive.org/details/gri_33125008690477' }, introduces: ['hist-3.6'],
          deps: ['hist-3.4'], refs: ['Mabillon 1681'],
          pic: 'Use the plates of dated scripts as Mabillon did. Judge a doubtful royal charter by one feature alone, then by the whole set of features, and count how often each way condemns a genuine document.' },
        { num: '3.8', kind: 'Method', name: 'Filling the gaps in a broken inscription', deps: ['hist-3.4'], refs: ['Leiden conventions for editing inscriptions'],
          pic: 'A stone has lost its right edge. Fill the gap with words that fit the space, the grammar and parallel texts, mark them with the editors’ brackets, and see what a later writer would claim if your brackets were dropped.' },
        { num: '3.9', kind: 'Paper', name: 'Restoring Ancient Texts with Deep Neural Networks', paper: { authors: 'Yannis Assael, Thea Sommerschield, Brendan Shillingford and others', year: 2022, title: 'Restoring and attributing ancient texts using deep neural networks', venue: 'Nature 603 (7900): 280–283', doi: '10.1038/s41586-022-04448-z' }, introduces: [],
          deps: ['hist-3.8', 'ling-4.9'], refs: ['Assael et al. 2022'],
          pic: 'Restore a damaged Greek line alone, then with a machine’s ranked suggestions and their probabilities. Compare the two scores with the paper’s, and look for a case in which a confident suggestion leads you astray.' },
        { num: '3.10', kind: 'Event', name: 'Who rewrote the Tārīkh al-Fattāsh?', deps: ['hist-3.2'], refs: ['Nobili and Mathee, Towards a New Study of the So-Called Tārīkh al-fattāsh (2015)'],
          pic: 'A chronicle of Songhay long passed as one work begun in the Askiya age. Sort passages by whom they flatter; those that foretell a twelfth caliph point to the court of Aḥmad Lobbo in the nineteenth century. Decide what the older layer can still tell us.' },
        { num: '3.11', kind: 'Event', name: 'The Hitler diaries: when experts agree too soon', deps: ['hist-3.1'], refs: ['Hamilton, The Hitler Diaries (1991)'],
          pic: 'In 1983 the handwriting experts were wrong for a simple reason: papers they were given for comparison came from the forger himself. Replay the checks in the order you like, see what each result is worth when the samples are tainted, and find the physical tests, on paper whitener, binding and ink, that ended it.' },
        { num: '3.12', kind: 'Hypothesis', name: 'The later the text, the older the hero (Gu Jiegang)', deps: ['hist-3.2'], refs: ['Gu Jiegang, essays of 1923'],
          pic: 'Plot China’s sage kings by the date of the first text that names them against the age in which they are said to have ruled. The two orders tend to run opposite ways. Then move a disputed text and see how much of the pattern depends on its date.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Fixing dates',
      summary: String.raw`Without dates there is no before and after, and so no cause. People have counted time by reigns, by lucky days, by cycles of sixty years and by the Moon. This chapter turns one system into another, ties floating lists to the sky, and shows how far a family tree or a king list can be trusted. It ends by testing a claim that three centuries never happened.`,
      items: [
        { num: '4.1', kind: 'Method', name: 'Not before, not after: boxing in a date', deps: ['hist-3.2'], refs: ['Howell & Prevenier'],
          pic: 'An undated letter mentions a bridge, a living queen and a price. Add each clue and watch the possible years shrink. Then remove one clue that proves unsafe and see how much of the box comes back.' },
        { num: '4.2', kind: 'Method', name: 'Ten lost days and the year that began in March', deps: ['hist-4.1'], refs: ['Howell & Prevenier'],
          pic: 'Cervantes and Shakespeare are both said to have died on 23 April 1616, yet not on the same day. Switch country and year to move between Julian and Gregorian dates and between New Year in January and in March, and repair a muddled exchange of letters.' },
        { num: '4.3', kind: 'Algorithm', name: 'One day count to join all calendars', deps: ['hist-4.2'], refs: ['al-Biruni, The Chronology of Ancient Nations'],
          pic: 'Give every day one running number and use it as a hub between the Hijri, Hebrew, Ethiopic, Śaka and Gregorian calendars. Convert the copperplate found at Laguna in the Philippines, Śaka year 822, and check that it gives 21 April 900 and the weekday it names.' },
        { num: '4.4', kind: 'Method', name: 'Reign years, era names and the cycle of sixty', deps: ['hist-4.1'], refs: ['Traditional East Asian dating'],
          pic: 'A text says only: a jiazi year. That comes back every sixty years. Turn the wheels of ten stems and twelve branches, add an era name or a ruler, and see how few hints are needed to single out one year.' },
        { num: '4.5', kind: 'Method', name: 'Reading a Maya Long Count date', deps: ['hist-4.3', 'nt-2.4', 'elem-3.6'], refs: ['Kennett et al., Correlating the Ancient Maya and Modern European Calendars (2013)'], pic: 'Set the five numbers of a carved date and check that the 260-day and 365-day cycles beside it agree; a slip by the reader shows at once. Then shift the constant that ties it to our calendar and see what radiocarbon from Tikal allows.' },
        { num: '4.6', kind: 'Event', name: 'The eclipse that anchors Assyria (763 BCE)', deps: ['hist-4.4'], refs: ['Stephenson, Historical Eclipses and Earth’s Rotation (1997)'],
          pic: 'Assyria named each year after an official, and one entry reports an eclipse of the Sun. Slide the floating list along a table of computed eclipses until one fits place, month and reign; every other year on the list then gets a date.' },
        { num: '4.7', kind: 'Method', name: 'King lists: one after another, or side by side?', deps: ['hist-4.4'], refs: ['The Sumerian King List', 'Manetho’s dynasties'],
          pic: 'Add up the reigns in a king list and the past becomes far too long. Drag dynasties so that they overlap wherever a letter, a marriage or a war shows that two rulers met, and find the shortest and longest history that breaks no link.' },
        { num: '4.8', kind: 'Method', name: 'Counting back by generations', deps: ['hist-4.7', 'demo-4.5'], refs: ['Vansina 1985', 'Henige 1971'],
          pic: 'A royal genealogy has 14 names. Choose the length of a generation, let brothers follow brothers and let some names drop out, and see the starting date spread over centuries. Try to make it narrow again with one dated visitor.' },
        { num: '4.9', kind: 'Paper', name: 'Oral Tradition and Chronology', paper: { authors: 'David P. Henige', year: 1971, title: 'Oral Tradition and Chronology', venue: 'The Journal of African History 12 (3): 371–389', doi: '10.1017/S0021853700010835' }, introduces: [],
          deps: ['hist-4.8'], refs: ['Henige 1971'],
          pic: 'Ask how often a throne really passes from father to son for ten generations in a row. Draw many successions at random, compare them with recorded dynasties, and flag the lists that are too tidy to be a plain record.' },
        { num: '4.10', kind: 'Hypothesis', name: 'Were 297 years invented? (rejected)', deps: ['hist-4.6', 'bighist-1.5'], refs: ['Discussion of H. Illig’s “phantom time” claim'],
          pic: 'One author claimed that the years 614 to 911 never took place. Cut them out of the time line and watch what breaks: eclipses reported from Tang China, tree rings, the Hijri count. Add what the claim must explain away for each.' },
        { num: '4.11', kind: 'Paper', name: 'The Chronology of Ancient Nations', paper: { authors: 'Abū Rayḥān al-Bīrūnī', year: 1000, title: 'al-Āthār al-bāqiya ʿan al-qurūn al-khāliya', venue: 'Written about 1000 CE; English translation by C. E. Sachau, The Chronology of Ancient Nations (London, 1879)', url: 'https://archive.org/details/in.ernet.dli.2015.282084' }, introduces: [],
          deps: ['hist-4.3'], refs: ['Sachau 1879'],
          pic: 'Al-Bīrūnī set the eras of Persians, Greeks, Jews, Christians and Muslims beside one another. Rebuild one of his tables, convert a date through it, and trace a disagreement back to the rule for leap years that causes it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Weighing accounts against each other',
      summary: String.raw`Two witnesses disagree; now the work begins. Historians set accounts side by side, ask who copied whom, and ask what each could have known. Agreement can mean truth or a shared source, and silence can mean absence or indifference. The aim is not to pick a winner but to say what is likely, how likely, and what new find would change the answer.`,
      items: [
        { num: '5.1', kind: 'Method', name: 'A table of claims: who fired first at Lexington?', deps: ['hist-2.1'], refs: ['Depositions and reports of April 1775', 'Wineburg 1991'],
          pic: 'Cut militia depositions, a British officer’s diary and newspaper reports of 19 April 1775 into single claims. Fill the table of who says what, and separate what all accept, what is disputed and what only one side mentions.' },
        { num: '5.2', kind: 'Principle', name: 'Two copies are one witness', deps: ['hist-5.1'], refs: ['Langlois & Seignobos', 'Howell & Prevenier'], pic: 'Five ancient writers tell of Alexander, but several draw on the same lost books. Draw the lines of borrowing and see the count of independent witnesses, and your certainty, fall. Do the same for ten news reports of one bridge collapse, then add one weak but independent witness and compare its worth with five more copies.' },
        { num: '5.3', kind: 'Principle', name: 'Admissions against one’s own side', deps: ['hist-5.1'], refs: ['Howell & Prevenier'],
          pic: 'Sort statements by whether they help or hurt the person who makes them, then raise the trust you give to those that hurt. Next find the traps: a boast that looks like a confession to us, and a modest pose that was the fashion.' },
        { num: '5.4', kind: 'Event', name: 'Kadesh: a victory told by two kings', deps: ['hist-5.1'], refs: ['Poem and Bulletin of Ramesses II', 'Egyptian–Hittite treaty'],
          pic: 'Ramesses II covered temple walls with his triumph over the Hittites. Set it beside the Hittite texts, the towns each side held afterwards and the later treaty that survives from both courts, and redraw the outcome on the map.' },
        { num: '5.5', kind: 'Principle', name: 'What does silence prove? Marco Polo in China', deps: ['hist-5.1', 'phil-6.7'], refs: ['Howell & Prevenier', 'Tosh & Lang ch. 7'],
          pic: 'He does not mention tea or bound feet; does it follow that he was never there (contested)? For each silence set how likely a real traveller, and a stay-at-home, were to mention it, and see how weak or strong it becomes. Then add what he did get right about salt and paper money.' },
        { num: '5.6', kind: 'Method', name: 'Which story fits the clues best?', deps: ['hist-5.2', 'phil-6.7', 'phil-8.12'], refs: ['SEP §4', 'Wikipedia, “Historical method”'],
          pic: 'Three stories compete to explain one empty town in an invented case. Rate how expected each clue is under each story, watch the balance move, and search for the one missing clue that would be worth a journey.' },
        { num: '5.7', kind: 'Method', name: 'What could they know yet? News on the move', deps: ['hist-4.1'], refs: ['Tosh & Lang ch. 2'],
          pic: 'A treaty was signed at Ghent on 24 December 1814 but not yet ratified; armies fought at New Orleans on 8 January 1815. Send news by ship, rider or telegraph over a map, and mark for each letter writer what had been decided but was still unknown. Then ask whether the battle was really fought “after the peace”.' },
        { num: '5.8', kind: 'Method', name: 'Counting the dead of Jallianwala Bagh', deps: ['hist-5.2', 'ecol-2.1'], refs: ['Hunter Committee report (1920)', 'Congress inquiry (1920)', 'V. N. Datta'],
          pic: 'Amritsar, 13 April 1919: the official figure is 379, the Congress inquiry put it near 1,000, a later historian near 700. See how each number was made. Then use marked-up invented name lists to find how two lists that overlap can hint at the names on neither.' },
        { num: '5.9', kind: 'Hypothesis', name: 'Where was Olaudah Equiano born? (contested)', deps: ['hist-5.1', 'hist-5.3'], refs: ['Carretta, Olaudah Equiano or Gustavus Vassa? (1999)', 'Equiano, The Interesting Narrative (1789)'],
          pic: 'His book tells of an Igbo childhood; a baptism entry of 1759 and a ship’s muster of 1773 say Carolina, while people who knew him recalled a boy who arrived in London with little English. Ask of each record who supplied the words, for what purpose and at what risk, and see how your view shifts when you change the weight of one of them.' },
        { num: '5.10', kind: 'Paper', name: 'The Muqaddimah on why reports go wrong', paper: { authors: 'Ibn Khaldūn', year: 1377, title: 'al-Muqaddimah', venue: 'Introduction to the Kitāb al-ʿIbar, first drafted 1377; Arabic edition, Maṭbaʿat al-Taqaddum, 1904', url: 'https://archive.org/details/almuqaddimah00ibnk' }, introduces: [],
          deps: ['hist-2.6', 'hist-5.2'], refs: ['Ibn Khaldūn, introduction and book 1'],
          pic: 'Ibn Khaldūn lists causes of false reports: loyalty to a party, trust in the teller, praise of the great, and ignorance of how societies work. Tag short reports with his causes, then test one of his own examples by asking whether it was possible at all.' },
        { num: '5.11', kind: 'Method', name: 'Follow the footnote', deps: ['hist-5.2', 'hist-1.5'], refs: ['Grafton, The Footnote: A Curious History', 'Tosh & Lang ch. 8'],
          pic: 'A striking claim in an invented book carries a note. Open it, then the note behind it, until you reach a document or an empty shelf. At each step mark what was added, dropped or made more certain, and then write the note you would have needed.' },
        { num: '5.12', kind: 'Paper', name: 'Historical Problem Solving', paper: { authors: 'Samuel S. Wineburg', year: 1991, title: 'Historical problem solving: A study of the cognitive processes used in the evaluation of documentary and pictorial evidence', venue: 'Journal of Educational Psychology 83 (1): 73–87', doi: '10.1037/0022-0663.83.1.73' }, introduces: [],
          deps: ['hist-5.1'], refs: ['Wineburg 1991'],
          pic: 'Read a set of documents while the view records your path. Did you look at the author line first, go back to compare, and place the text in its time? Compare your path with the habits of the historians and the school students in the study.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Voices: oral history and oral tradition',
      summary: String.raw`Much of the past was never written, and much of what was written leaves most people out. Interviews record what living people remember; oral traditions carry words over generations. Both have their own rules, skilled keepers and typical errors, and both belong to someone. The chapter shows how to listen, how to compare tellings, and when a mistake is itself a piece of evidence.`,
      items: [
        { num: '6.1', kind: 'Concept', name: 'Memory of a life or tradition of a people?', deps: ['hist-1.3'], refs: ['Vansina 1985', 'Tosh & Lang ch. 3'],
          pic: 'Place accounts by two dials: how many mouths stand between the event and the teller, and how fixed the wording must be. Eyewitness, family story, praise poem, epic and proverb land in different corners and need different questions.' },
        { num: '6.2', alias: 'exper-10.2', name: 'An interview that follows the teller’s thread' },
        { num: '6.3', kind: 'Method', name: 'The transcript is already a choice', deps: ['hist-6.2'], refs: ['Portelli 1981'],
          pic: 'Turn one spoken minute into text in three ways: every sound, tidy sentences, spelled “dialect”. Ask readers’ questions of each version and see how the choice of spelling changes how clever, sad or certain the speaker seems.' },
        { num: '6.4', kind: 'Event', name: 'One woman, two interviews: Charleston, 1937', deps: ['hist-6.2', 'hist-5.1'], refs: ['Federal Writers’ Project, South Carolina Narratives, part 2 (Project Gutenberg 21508)'],
          pic: 'The project’s files hold interviews with Susan Hamlin and with Susan Hamilton of the same address, taken by different writers; most readers think she is one person. Mark what is said about owners, sales and punishment in each, and ask who was listening.' },
        { num: '6.5', kind: 'Principle', name: 'Whose story is it? Consent and restriction', deps: ['hist-6.2'], refs: ['Oral History Association best practices'], pic: 'A recorded interview enters an archive. Agree the terms with the speaker (open now, after thirty years, without the name, or only for elders), then let a grandchild, a court and a film-maker ask to hear it, and see whom each term protects or shuts out.' },
        { num: '6.6', kind: 'Phenomenon', name: 'The floating gap: why the middle goes missing', deps: ['hist-6.1', 'hist-4.8'], refs: ['Vansina 1985'],
          pic: 'Let invented stories pass down through ten generations. Recent times stay full and the age of origins grows, while the time between thins out. Change how often stories are retold and see the gap move along with the living.' },
        { num: '6.7', kind: 'Method', name: 'What can a historian take from Sunjata?', deps: ['hist-6.1', 'hist-5.2', 'lit-8.4'], refs: ['Printed versions by D. T. Niane (1960) and Gordon Innes (1974)', 'Ibn Khaldūn on the kings of Mali'], pic: 'Put each claim of Mali’s founding epic, as told by several jeliw (masters of the word), through three tests: do independent tellings share it, does it flatter a patron, does a writer outside the tradition, such as Ibn Khaldūn in the fourteenth century, report it too? Sort the claims, and say what the epic knows that no chronicle does.' },
        { num: '6.8', kind: 'Phenomenon', name: 'When a wrong date is the evidence', deps: ['hist-6.3', 'psych-9.15'], refs: ['Portelli, The Death of Luigi Trastulli (1991)'],
          pic: 'Police killed the steelworker Luigi Trastulli in Terni in 1949, during a protest against NATO; many later placed his death in the layoffs of 1953. Move the event in memory, read what each date makes it mean, and say what the slip tells us about the town.' },
        { num: '6.9', kind: 'Hypothesis', name: 'Can stories remember a drowned coast? (contested)', deps: ['hist-6.6', 'bighist-4.2'], refs: ['Nunn and Reid, Aboriginal Memories of Inundation of the Australian Coast (2015)'],
          pic: 'Published stories from many places on Australia’s coast tell of land taken by the sea. Lower the sea on a depth map until it matches each story, read off the age, and then argue the other side: could the shape of the bay have suggested the tale?' },
        { num: '6.10', kind: 'Paper', name: 'The Peculiarities of Oral History', paper: { authors: 'Alessandro Portelli', year: 1981, title: 'The Peculiarities of Oral History', venue: 'History Workshop Journal 12 (1): 96–107', doi: '10.1093/hwj/12.1.96' }, introduces: ['hist-6.8'],
          deps: ['hist-6.3'], refs: ['Portelli 1981'],
          pic: 'Treat one interview twice: as a store of facts to be checked, and as a sign of what events meant to the teller. Choose which passages serve which use, and find one that fails as a fact but counts as meaning.' },
        { num: '6.11', kind: 'Paper', name: 'Oral Tradition as History', paper: { authors: 'Jan Vansina', year: 1985, title: 'Oral Tradition as History', venue: 'University of Wisconsin Press', doi: '10.2307/jj.36106057' }, introduces: ['hist-6.6'],
          deps: ['hist-6.1', 'hist-6.7'], refs: ['Vansina 1985'],
          pic: 'Send one message down a chain that you design: a single line of tellers, many crossing lines, or a trained keeper who is checked in public. Compare what arrives, and say which chain lets you rebuild the first wording.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'Archives and the people who are missing',
      summary: String.raw`An archive is not the past; it is what somebody kept. This chapter follows how records are made, lost, burned, hidden and found again. States wrote about the people they ruled, so rulers’ worries fill the shelves. Reading for the gaps is a craft with rules: a silence can be measured, explained and sometimes answered, but it must not be filled with fiction passed off as fact.`,
      items: [
        { num: '7.1', kind: 'Model', name: 'Survival is not a fair sample', deps: ['hist-1.1', 'epi-6.2'], refs: ['Tosh & Lang ch. 6'],
          pic: 'Start with 1,000 invented records of rich and poor, on clay, paper and palm leaf. Apply fire, damp, war and spring cleaning. Estimate the share of poor households from what survives, then find which kind of loss misleads you most.' },
        { num: '7.2', kind: 'Method', name: 'Three days in an archive', deps: ['hist-1.4', 'hist-7.1', 'media-11.1'], refs: ['MIT 21H.390 week 2', 'MIT 21H.931'], pic: 'You may order twelve boxes. The list follows the office that made the papers, not your topic, so guess which clerk would have met your weaver. Order, look, change your guess, and compare your path with a search by keyword alone.' },
        { num: '7.3', kind: 'Method', name: 'Reading along the grain', deps: ['hist-2.4', 'hist-7.2'], refs: ['Stoler 2002'],
          pic: 'Before looking for hidden voices, look at the form itself: which boxes it has, what it repeats, what makes the clerk nervous. Fill in an official form for three households and see which lives it cannot hold.' },
        { num: '7.4', kind: 'Paper', name: 'Colonial Archives and the Arts of Governance', paper: { authors: 'Ann Laura Stoler', year: 2002, title: 'Colonial archives and the arts of governance', venue: 'Archival Science 2 (1–2): 87–109', doi: '10.1007/BF02435632' }, introduces: ['hist-7.3'],
          deps: ['hist-7.3'], refs: ['Stoler 2002'],
          pic: 'Sort the topics of a set of invented reports from a colonial office by how much paper they produced and how many people they touched. Look for the subjects with too much paper, and say what the office was afraid of.' },
        { num: '7.5', kind: 'Concept', name: 'Four moments when silence enters history', deps: ['hist-7.1'], refs: ['Trouillot 1995'],
          pic: 'Follow one life from the event to the source, to the archive, to the story, to what is thought worth teaching. Close one of the four gates at a time and see at which one the person vanishes, and whether a later step could bring them back.' },
        { num: '7.6', kind: 'Paper', name: 'Silencing the Past', paper: { authors: 'Michel-Rolph Trouillot', year: 1995, title: 'Silencing the Past: Power and the Production of History', venue: 'Beacon Press, Boston', url: 'https://archive.org/details/silencingpastpow0000trou_p7c2' }, introduces: ['hist-7.5'],
          deps: ['hist-7.5'], refs: ['Trouillot 1995'],
          pic: 'Trouillot argued that observers could not think of the Haitian Revolution as one even while it went on. Compare the words planters, newspapers and the rebels’ own letters used for the same months, then count its lines in schoolbooks you choose.' },
        { num: '7.7', kind: 'Event', name: 'Haiti’s declaration, found among Jamaica’s papers', deps: ['hist-7.2'], refs: ['Gaffield, Haiti’s Declaration of Independence: Digging for Lost Documents'],
          pic: 'For a long time no copy of the first printing of the declaration of 1 January 1804 could be found, in Haiti or elsewhere. Use the map of ships, governors and letters to decide where a copy should have gone; in 2010 Julia Gaffield found one in the British National Archives.' },
        { num: '7.8', kind: 'Event', name: 'Palmares: a free town described by its enemies', deps: ['hist-7.3', 'hist-5.3'], refs: ['Dutch and Portuguese expedition reports, seventeenth century'],
          pic: 'People who had escaped slavery held Palmares in Brazil for most of the seventeenth century, yet the reports come from those sent to destroy it. Code each detail as seen, heard or feared, and draw a plan that uses only what an enemy had no reason to invent.' },
        { num: '7.9', kind: 'Event', name: 'Ashoka’s missing edict', deps: ['hist-5.5'], refs: ['Major Rock Edicts at Girnar, Dhauli and Jaugada'],
          pic: 'Several rocks carry Ashoka’s regret for the war in Kalinga, edict XIII. At Dhauli and Jaugada, in Kalinga itself, edicts XI to XIII are missing and two others, addressed to officials there, stand in their place. Compare the sites on a map and rank reasons for the gap: tact, a local message, or a batch of texts that never arrived.' },
        { num: '7.10', kind: 'Method', name: 'Sampling eighty million pages in Guatemala', deps: ['hist-7.1', 'epi-6.2'], refs: ['Historical Archive of the National Police, found in 2005'],
          pic: 'In 2005 a vast store of old police papers was found in Guatemala City. Nobody can read it all, and reading only the shocking files misleads. Draw random samples by building, shelf and bundle from an invented store and see what you may claim about the whole.' },
        { num: '7.11', kind: 'Phenomenon', name: 'The shadow of the search box', deps: ['hist-7.2'], refs: ['Putnam, The Transnational and the Text-Searchable (2016)'],
          pic: 'Search an invented press in which some towns, languages and years were scanned and others not. Your map of the past follows the scanner. Correct it by counting pages searched as well as hits, and find what no correction can restore.' },
        { num: '7.12', kind: 'Paper', name: 'Venus in Two Acts', paper: { authors: 'Saidiya Hartman', year: 2008, title: 'Venus in Two Acts', venue: 'Small Axe 12 (2): 1–14', doi: '10.1215/-12-2-1' }, introduces: [],
          deps: ['hist-7.5'], refs: ['Hartman 2008'],
          pic: 'A girl appears in the record of a slave ship as little more than a name. Write three captions for her: only what is attested, what is probable, what is imagined. Decide how each must be marked so that care for her does not become a new untruth.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Why did it happen?',
      summary: String.raw`Explaining an event means choosing among causes: slow pressures, sudden sparks, decisions and luck. We cannot run the past again, but we can ask disciplined “what if” questions and test the steps of an explanation against the record. The order in which we tell things also explains, so the chapter looks hard at stories. Hindsight is the constant trap: those who lived it did not know the end.`,
      items: [
        { num: '8.1', kind: 'Concept', name: 'Long fuses, short fuses and sparks', deps: ['hist-1.5', 'epi-4.2'], refs: ['OpenStax vol. 1 §1.3', 'Tosh & Lang ch. 8'],
          pic: 'Sort causes of the Haitian Revolution, from sugar and law to the night of August 1791, by how long they had been at work. Remove one at a time and say if the rising would still come, come later, or take another form.' },
        { num: '8.2', kind: 'Concept', name: 'People make history, but not as they please', deps: ['hist-8.1'], refs: ['Tosh & Lang ch. 10'],
          pic: 'In an invented succession crisis set how strong the institutions are and how unusual the leader is. Run it many times with leaders swapped; find the settings where the person matters and those where anyone would have ended up in the same place.' },
        { num: '8.3', kind: 'Model', name: 'Turning points: when small things count', deps: ['hist-8.2', 'soc-5.17'], refs: ['Capoccia and Kelemen, The Study of Critical Junctures (2007)'],
          pic: 'Roll a ball over a landscape that is flat in places and deeply cut in others. A nudge on the flat part changes the end; later the same nudge does nothing. Mark when the choice closed, and test your mark by nudging just before and just after.' },
        { num: '8.4', kind: 'Principle', name: 'Change as little as possible: fair what-ifs', deps: ['hist-8.3', 'causal-7.2'], refs: ['Tosh & Lang ch. 12', 'SEP §3'],
          pic: 'Write a “what if” and see it scored: how small is the change, could people then have chosen it, what else would have had to be different, and how far ahead do you claim to see? Rework a wild one until it teaches something about the real case.' },
        { num: '8.5', kind: 'Event', name: 'A note, a question and an open gate: Berlin 1989', deps: ['hist-8.4', 'hist-5.7', 'behav-3.15'], refs: ['Press conference of 9 November 1989'],
          pic: 'Günter Schabowski read out new travel rules and, asked when they applied, said at once. Go through 9 November minute by minute with the ending covered, write down your odds for an open border by midnight, then change one message or one order. Separate the accident of the night from what weeks of protest had already decided.' },
        { num: '8.6', kind: 'Method', name: 'Hoops and smoking guns: testing the steps', deps: ['hist-5.6', 'phil-6.7'], refs: ['Collier, Understanding Process Tracing (2011)', 'Mahoney, The Logic of Process Tracing Tests (2012)'],
          pic: 'Break an explanation into steps and hold each against a clue. Some clues must be there or the idea fails; some, if found, nearly prove it. Sort the clues of an invented palace fire into the two kinds and choose what to look for next.' },
        { num: '8.7', kind: 'Concept', name: 'One drought, two plots', deps: ['hist-1.7'], refs: ['Cronon 1992', 'Tosh & Lang ch. 8'],
          pic: 'Take one list of dated facts about the Great Plains and the Dust Bowl. Choose where to begin, where to stop and who the hero is, and the same facts turn into a story of progress or of ruin. Then find a fact that one of the stories cannot bear.' },
        { num: '8.8', kind: 'Paper', name: 'A Place for Stories: Nature, History, and Narrative', paper: { authors: 'William Cronon', year: 1992, title: 'A Place for Stories: Nature, History, and Narrative', venue: 'The Journal of American History 78 (4): 1347–1376', doi: '10.2307/2079346' }, introduces: ['hist-8.7'],
          deps: ['hist-8.7'], refs: ['Cronon 1992'],
          pic: 'Lay out the plots of several histories of the Plains as rising and falling lines on one axis of years. Add the lines that Native nations, farmers’ wives or the grass itself would draw, and ask which rules every version must still obey.' },
        { num: '8.9', kind: 'Hypothesis', name: 'Does history need general laws? (contested)', deps: ['hist-8.1', 'causal-7.1'], refs: ['Hempel 1942', 'SEP §§2–3'],
          pic: 'Take a “because” from a history book and write out the general rule it seems to lean on. Look for cases that break the rule, weaken it to “often”, and judge whether the explanation got worse or simply more honest.' },
        { num: '8.10', kind: 'Paper', name: 'The Function of General Laws in History', paper: { authors: 'Carl G. Hempel', year: 1942, title: 'The Function of General Laws in History', venue: 'The Journal of Philosophy 39 (2): 35–48', doi: '10.2307/2017635' }, introduces: ['hist-8.9'],
          deps: ['hist-8.9'], refs: ['Hempel 1942'],
          pic: 'Rebuild Hempel’s pattern with his radiator that cracks in the frost: starting conditions plus laws give the event. Now put in farmers who leave a dry region, see which laws you must supply, and mark those you cannot state.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Scales, comparisons and kinds of history',
      summary: String.raw`The same year looks different from a village, a kingdom or an ocean. This chapter changes the zoom: slow landscapes, single lives, crowds, careers counted by the thousand. It compares societies and also follows the threads that tie them together. Each way of cutting the past shows something and hides something, including the names we give to its periods.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'Three speeds of time', deps: ['hist-8.1'], refs: ['Braudel 1958', 'Tosh & Lang ch. 5'],
          pic: 'Zoom one harbour town from days to decades to centuries. Battles, prices and coastline each come into view at their own speed. Choose an event and find the zoom at which it stops being visible, and the one at which it starts to make sense.' },
        { num: '9.2', kind: 'Paper', name: 'History and the Social Sciences: The Longue Durée', paper: { authors: 'Fernand Braudel', year: 1958, title: 'Histoire et Sciences sociales : La longue durée', venue: 'Annales. Histoire, Sciences Sociales 13 (4): 725–753', doi: '10.3406/ahess.1958.2781' }, introduces: [],
          deps: ['hist-9.1'], refs: ['Braudel 1958'],
          pic: 'Pull one real series, such as five centuries of grain prices, apart into slow drift, swings of decades and sudden spikes. Give each layer an explanation, then ask what a historian who saw only one layer would have believed.' },
        { num: '9.3', kind: 'Concept', name: 'Where does a period begin? (contested)', deps: ['hist-9.1'], refs: ['OpenStax vol. 1 §1.1', 'Tosh & Lang ch. 5'],
          pic: 'Drag the borders of the “Middle Ages” over dated events from Europe, Song China, the Swahili coast and the Andes. A border that fits one region cuts another in half. Propose a period of your own and see what it groups and what it splits.' },
        { num: '9.4', kind: 'Hypothesis', name: 'Martin Guerre: what did Bertrande know? (contested)', deps: ['hist-5.6'], refs: ['Davis, On the Lame (1988)', 'Finlay, The Refashioning of Martin Guerre (1988)'],
          pic: 'In 1560 a man was tried in Toulouse for having taken the place of Bertrande’s missing husband for years. Read what the judge Jean de Coras wrote, mark evidence for a wife who was deceived or who agreed, and see how much a tale of one village rests on “perhaps”.' },
        { num: '9.5', kind: 'Method', name: 'History from below: what did the crowd want?', deps: ['hist-2.4'], refs: ['Thompson, The Moral Economy of the English Crowd (1971)', 'Tosh & Lang ch. 5'],
          pic: 'Code reports of eighteenth-century food riots: did people steal the grain, or sell it at a price they called fair and hand over the money? Move cases along the scale from hunger to principle and see what the word “riot” had hidden.' },
        { num: '9.6', kind: 'Method', name: 'Comparing two societies without cheating', deps: ['hist-8.1'], refs: ['Bloch, Pour une histoire comparée des sociétés européennes (1928)', 'Skocpol and Somers, The Uses of Comparative History (1980)'],
          pic: 'Pick the features on which to compare Tokugawa Japan and ancien-régime France. Choose only likenesses and they become twins; choose only differences and they are worlds apart. Fix your list before you look at the facts and see what is left to explain.' },
        { num: '9.7', kind: 'Concept', name: 'Connected histories', deps: ['hist-9.6'], refs: ['Subrahmanyam 1997', 'Tosh & Lang ch. 5'],
          pic: 'Follow one thing that crosses borders in the sixteenth century: a prophecy of the end of the age, silver, a gunner. Join dated sightings from Lisbon to Istanbul, Goa and Beijing, and decide for each pair if it is a contact, a shared cause or a coincidence.' },
        { num: '9.8', kind: 'Paper', name: 'Connected Histories', paper: { authors: 'Sanjay Subrahmanyam', year: 1997, title: 'Connected Histories: Notes towards a Reconfiguration of Early Modern Eurasia', venue: 'Modern Asian Studies 31 (3): 735–762', doi: '10.1017/S0026749X00017133' }, introduces: ['hist-9.7'],
          deps: ['hist-9.7'], refs: ['Subrahmanyam 1997'],
          pic: 'Map the rulers and preachers around 1500 to 1600 who expected a new age as the Muslim year 1000 came near. Colour them first by today’s nations and then by shared texts and travellers, and see which map explains the timing better.' },
        { num: '9.9', kind: 'Paper', name: 'Gender: A Useful Category of Historical Analysis', paper: { authors: 'Joan W. Scott', year: 1986, title: 'Gender: A Useful Category of Historical Analysis', venue: 'The American Historical Review 91 (5): 1053–1075', doi: '10.1086/ahr/91.5.1053' }, introduces: [],
          deps: ['hist-2.3'], refs: ['Scott 1986'],
          pic: 'Take political speeches that do not mention women at all and mark each image of manliness, fatherhood or weakness. Switch the images off and see which arguments about war, tax or the vote lose their force.' },
        { num: '9.10', kind: 'Method', name: 'Many small lives: counting careers', deps: ['hist-5.2', 'epi-6.2', 'educ-8.13'], refs: ['China Biographical Database (open data)', 'Tosh & Lang ch. 5'], pic: 'Draw a few hundred officials of Song China from the open China Biographical Database. Compare the home regions and kin ties of those who passed the examinations, then ask who is missing because nobody wrote their epitaph.' },
        { num: '9.11', kind: 'Method', name: 'Cherry blossom diaries of Kyoto', deps: ['hist-7.1', 'bighist-1.5'], refs: ['Aono and Kazui, Phenological data series of cherry tree flowering in Kyoto (2008)'],
          pic: 'Court diaries note blossom parties in Kyoto over more than a thousand years. Turn a mention into a flowering date, fill or leave the gaps, plot the series, and find out how a party moved for politics would disturb your reading of spring warmth.' },
        { num: '9.12', kind: 'Paper', name: 'Postcoloniality and the Artifice of History', paper: { authors: 'Dipesh Chakrabarty', year: 1992, title: 'Postcoloniality and the Artifice of History: Who Speaks for “Indian” Pasts?', venue: 'Representations 37: 1–26', doi: '10.2307/2928652' }, introduces: [],
          deps: ['hist-9.3', 'hist-9.6'], refs: ['Chakrabarty 1992'],
          pic: 'Mark each word in a textbook page on nineteenth-century Bengal that measures it against Europe: “late”, “not yet”, “failed”, “feudal”. Rewrite the page without them, then turn the test round and describe England as an incomplete Bengal. Ask which comparisons survive and which only looked natural.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Case files, before about 1500',
      summary: String.raw`Now the tools go to work on real puzzles from Asia, Africa, North America and Europe. In most of them a written story meets another kind of evidence: bone, stone, tree rings, DNA, a neighbour’s chronicle. The point is not the final answer, which is often still open. It is to see which clue carries the weight.`,
      items: [
        { num: '10.1', kind: 'Event', name: 'The Shang kings speak from the bones', deps: ['hist-4.7', 'hist-3.12'], refs: ['Sima Qian, Shiji 3', 'Wang Guowei’s study of 1917'],
          pic: 'Sima Qian listed the Shang kings a thousand years after them, and some doubted the dynasty itself. Match his list to the ancestors named on oracle bones, find the few kings out of order, and judge how good his lost sources must have been.' },
        { num: '10.2', kind: 'Event', name: 'Darius carves his own story at Bisitun (contested)', deps: ['hist-5.3', 'hist-2.8'], refs: ['Bisitun inscription in Old Persian, Elamite and Babylonian', 'Herodotus, Histories 3'],
          pic: 'Darius says he killed a magus who had pretended to be the prince Bardiya. Compare his three texts with Herodotus, list who gained from the tale, and weigh it against the plain alternative: that the man he killed was the true prince.' },
        { num: '10.3', kind: 'Event', name: 'Mansa Musa in Cairo: how gold loses its price', deps: ['hist-5.3'], refs: ['al-ʿUmarī, Masālik al-abṣār', 'Catalan Atlas (1375)'],
          pic: 'Al-ʿUmarī asked people in Cairo about the visit of Mali’s ruler in 1324. Put his figures in a table with their speakers and their distance in years, try to test the fall in the price of gold against other prices, and mark what is report and what is legend.' },
        { num: '10.4', kind: 'Event', name: 'Kilwa: a chronicle in Arabic and in Portuguese', deps: ['hist-5.1', 'hist-4.8'], refs: ['Barros, Décadas da Ásia I (1552)', 'Strong, The History of Kilwa (1895)', 'Brielle et al., Swahili coast genomes (Nature 2023)'],
          pic: 'Two versions tell how princes from Shiraz founded the Swahili city of Kilwa. Align the sultans and reigns, find where they part, and add coins and DNA from the coast to ask what “from Shiraz” may have meant to those who said it.' },
        { num: '10.5', kind: 'Event', name: 'Vinland: two sagas and one year', deps: ['hist-6.6', 'geol-2.6'], refs: ['Saga of the Greenlanders', 'Saga of Erik the Red'],
          pic: 'Two sagas disagree about who sailed west and how often. Sort their claims into those that the site at L’Anse aux Meadows in Newfoundland can test and those it cannot, and see which parts of the stories the ground supports.' },
        { num: '10.6', kind: 'Paper', name: 'Evidence for European Presence in the Americas in AD 1021', paper: { authors: 'Margot Kuitems, Birgitta L. Wallace, Charles Lindsay and others', year: 2021, title: 'Evidence for European presence in the Americas in ad 1021', venue: 'Nature 601 (7893): 388–391', doi: '10.1038/s41586-021-03972-8' }, introduces: [], deps: ['hist-10.5', 'geol-2.6', 'bighist-1.5', 'archaeo-4.5'], refs: ['Kuitems et al. 2021'], pic: 'Three pieces of wood cut with metal blades came from three different trees, and each gives the same felling year. Mark the ring of 993, when cosmic rays left a jump in radiocarbon, count to the bark, then give yourself a chance of missing or doubling a ring. See how rarely three wrong counts would agree on 1021.' },
        { num: '10.7', kind: 'Hypothesis', name: 'When was the Haudenosaunee League made? (contested)', deps: ['hist-6.6', 'hist-4.6', 'intl-2.7'], refs: ['Haudenosaunee tradition of the Great Law', 'Scholarly debate on the eclipse of 1142'], pic: 'A tradition links the founding with a darkened Sun. Turn eclipse paths over the lands of the Five Nations, compare 1142 with later candidates around 1450, add settlement evidence, and ask who has the standing to settle the question.' },
        { num: '10.8', kind: 'Event', name: 'Somnath 1026: one raid, many tellings', deps: ['hist-5.1', 'hist-2.6'], refs: ['Thapar, Somanatha: The Many Voices of a History'],
          pic: 'Maḥmūd of Ghazna raided the temple at Somnath. Set court chronicles in Persian, inscriptions from Goa and Gujarat, Jain texts and speeches of the 1840s on one axis. See which appear at once, which numbers become a formula, and which centuries made it a symbol.' },
        { num: '10.9', kind: 'Event', name: 'Angkor through a visitor’s eyes, 1296–97', deps: ['hist-2.2'], refs: ['Zhou Daguan, The Customs of Cambodia'],
          pic: 'The envoy Zhou Daguan lived at Angkor for almost a year. Mark each of his remarks as seen, heard or compared with home, then check them against Khmer inscriptions and reliefs: markets run by women, houses of wood, processions of gold.' },
        { num: '10.10', kind: 'Paper', name: 'The Source of the Black Death in Central Eurasia', paper: { authors: 'Maria A. Spyrou, Lyazzat Musralina, Guido A. Gnecchi Ruscone and others', year: 2022, title: 'The source of the Black Death in fourteenth-century central Eurasia', venue: 'Nature 606 (7915): 718–724', doi: '10.1038/s41586-022-04800-3' }, introduces: [],
          deps: ['hist-4.1', 'bighist-6.5'], refs: ['Spyrou et al. 2022'],
          pic: 'Count dated gravestones near Lake Issyk-Kul in Kyrgyzstan and find the leap in 1338 and 1339, where Syriac texts name a pestilence. Add bacterial DNA from the same graves, place it on the family tree of plague, and say what is shown and what is not.' },
        { num: '10.11', kind: 'Event', name: 'Zheng He’s stone: one gift, three gods', deps: ['hist-2.2', 'hist-2.8'], refs: ['Galle trilingual inscription, dated 1409'],
          pic: 'A stele found at Galle in Sri Lanka speaks Chinese, Tamil and Persian. Line up the three texts: the gifts are much alike, but one thanks the Buddha, one a form of Vishnu and one Allah. Decide what each reader was meant to think, and whether anyone would have noticed.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Case files, since about 1500',
      summary: String.raw`Empires left mountains of paper, and the people they met left their own accounts in words, knots, songs and court claims. In these cases the two are read together. Some concern violence, so the sources are handled with care and the dead are counted, not used. Several are still argued over in parliaments and courtrooms as well as in journals.`,
      items: [
        { num: '11.1', kind: 'Event', name: 'The fall of Tenochtitlan in two columns', deps: ['hist-2.8', 'hist-5.1'], refs: ['Florentine Codex, book 12 (Digital Florentine Codex)'],
          pic: 'Book 12 of the Florentine Codex gives the war in Nahuatl on one side, in Spanish on the other, with pictures between. Align the passages, find what the Spanish column shortens or skips, and treat the pictures as a third witness.' },
        { num: '11.2', kind: 'Paper', name: 'Khipus Matched to a Census in the Santa Valley', paper: { authors: 'Manuel Medrano and Gary Urton', year: 2018, title: 'Toward the Decipherment of a Set of Mid-Colonial Khipus from the Santa Valley, Coastal Peru', venue: 'Ethnohistory 65 (1): 1–23', doi: '10.1215/00141801-4260638' }, introduces: [], deps: ['hist-5.2', 'ling-7.5', 'elem-2.5'], refs: ['Medrano and Urton 2018'], pic: 'Six knotted-cord records seem to match a Spanish census of 1670 with 132 tribute payers. Pair knot values with payments, test the idea that the way a cord is tied marks a social half, and shuffle the data to see how easily a match could come by chance.' },
        { num: '11.3', kind: 'Event', name: 'The wave without an earthquake, January 1700', deps: ['hist-4.3', 'geo-6.7'], refs: ['Atwater et al., The Orphan Tsunami of 1700 (USGS)'],
          pic: 'Villages in Japan recorded a tsunami with no shaking before it. Read the arrival times, run the wave back over the Pacific, and join it to drowned forests and to First Nations accounts of a night of flood and shaking on the coast of Cascadia.' },
        { num: '11.4', kind: 'Paper', name: 'The Cascadia Earthquake in Japanese Tsunami Records', paper: { authors: 'Kenji Satake, Kunihiko Shimazaki, Yoshinobu Tsuji and Kazue Ueda', year: 1996, title: 'Time and size of a giant earthquake in Cascadia inferred from Japanese tsunami records of January 1700', venue: 'Nature 379 (6562): 246–249', doi: '10.1038/379246a0' }, introduces: ['hist-11.3'],
          deps: ['hist-11.3', 'geo-6.7'], refs: ['Satake et al. 1996'],
          pic: 'Convert old Japanese dates and hours, subtract the crossing time and get the evening of 26 January 1700 in North America. Then change the wave heights you read from the documents and see how the size of the earthquake answers.' },
        { num: '11.5', kind: 'Hypothesis', name: 'Why was Captain Cook killed? (contested)', deps: ['hist-5.6', 'hist-7.3'], refs: ['Sahlins, Islands of History', 'Obeyesekere, The Apotheosis of Captain Cook'],
          pic: 'Kealakekua Bay, Hawaiʻi, 14 February 1779. Place journals of the crew and later Hawaiian accounts on a plan of the shore, minute by minute. Then see how two scholars read the same lines: as a ritual out of season, or as a quarrel that Europeans dressed up as worship.' },
        { num: '11.6', kind: 'Hypothesis', name: 'The Mfecane: whose wars? (contested)', deps: ['hist-6.7', 'hist-5.6'], refs: ['Cobbing, The Mfecane as Alibi (1988)', 'Hamilton, Terrific Majesty (1998)', 'James Stuart Archive'],
          pic: 'Wars and flight shook southern Africa in the early nineteenth century. Give causes (the Zulu kingdom, drought, slave and cattle raiding, trade) a place and a date, add testimonies in isiZulu recorded around 1900, and see which map each explanation needs.' },
        { num: '11.7', kind: 'Method', name: 'Mapping killings on Australia’s frontier', deps: ['hist-5.2', 'hist-7.1'], refs: ['Colonial Frontier Massacres in Australia, 1788–1930 (University of Newcastle)'],
          pic: 'The project grades how strong the evidence is for each site. Apply its published rules to anonymised case summaries, set your threshold for “shown” and “likely”, and see the total change. Then ask why settlers’ private letters often say more than reports.' },
        { num: '11.8', kind: 'Hypothesis', name: 'What was promised in 1915? (contested)', deps: ['hist-2.8', 'hist-2.2'], refs: ['McMahon–Hussein correspondence, letter of 24 October 1915'],
          pic: 'A British letter excluded lands “west of the districts of Damascus, Homs, Hama and Aleppo”. Draw the line for each meaning of “district”, compare the English and Arabic, and see which cities fall in or out. Then set the letter beside other promises of the same years.' },
        { num: '11.9', kind: 'Event', name: 'How many died at Ciénaga in 1928? (contested)', deps: ['hist-5.8', 'hist-6.8'], refs: ['General Cortés Vargas’s account', 'US diplomatic cables of 1928–29', 'García Márquez, One Hundred Years of Solitude'],
          pic: 'After Colombian troops fired on banana strikers, counts ran from 47 to over 1,000; a novel later said 3,000. Trace each number to its first writer and its reason, and see how a figure from fiction entered public memory.' },
        { num: '11.10', kind: 'Event', name: 'Kenya’s detainees and the files that turned up', deps: ['hist-6.4', 'hist-7.3'], refs: ['Mutua and others v Foreign and Commonwealth Office (2011, 2012)'],
          pic: 'Survivors of the camps of the 1950s told a London court what was done to them; the state then admitted to a store of files moved out of Kenya. Match testimony to memos, note what neither side had written down, and decide which claims became provable and when.' },
        { num: '11.11', kind: 'Event', name: 'Chief Roi Mata: a name, a grave and a date', deps: ['hist-6.6', 'hist-4.1', 'geol-2.6'], refs: ['Garanger’s excavations in central Vanuatu, 1960s', 'Chief Roi Mata’s Domain (UNESCO World Heritage)'],
          pic: 'People of Efate in Vanuatu tell of a chief who made peace and was buried with many others on the island of Eretok. A grave was found there, dated at first to the thirteenth century and later to about 1600. Move the date and see which links in the story, the genealogies and the volcano of 1452 still hold. The plan is drawn without the dead.' },
        { num: '11.12', kind: 'Event', name: 'The emperor’s letter to George III, 1793', deps: ['hist-2.2', 'hist-7.5', 'hist-8.7'], refs: ['Harrison, The Qianlong Emperor’s Letter to George III (2017)', 'OpenStax, World History'],
          pic: 'Qianlong told Britain that China had no need of its goods, and generations read this as blindness. Open the other court papers of the same weeks, which worry about ships and coastal defence. Then slide through the decades to see when the letter became famous, who chose it, and which papers were left out.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Memory and public history',
      summary: String.raw`Most people meet the past in statues, holidays, schoolbooks, museums and speeches, not in archives. These places choose what to honour and what to leave out, and the choices can be dated and compared. The chapter shows how nations remember the same war differently, how traditions are made, and what happens when history is put on trial. It closes with a warning about easy lessons.`,
      items: [
        { num: '12.1', kind: 'Concept', name: 'What a group remembers', deps: ['hist-6.6'], refs: ['Halbwachs, On Collective Memory', 'Assmann, Collective Memory and Cultural Identity (1995)', 'Tosh & Lang ch. 3'],
          pic: 'Give invented families, towns and states the same hundred events and let each retell those that suit it. Watch living memory fade after about three generations while ceremonies keep a few events sharp, and see what a new ceremony can bring back.' },
        { num: '12.2', kind: 'Phenomenon', name: 'One war, eleven national memories', deps: ['hist-12.1'], refs: ['Roediger et al., Competing national memories of World War II (2019)'],
          pic: 'Name your ten key events of the Second World War and guess your country’s share of the victory. Then compare your list with the published answers from eleven countries, and find an event that one nation puts first and the others hardly mention.' },
        { num: '12.3', kind: 'Method', name: 'When were the monuments built?', deps: ['hist-12.1', 'hist-2.1'], refs: ['Southern Poverty Law Center, Whose Heritage? data', 'Tosh & Lang ch. 14'],
          pic: 'Plot the dates of the monuments, not those of the war they honour. For Confederate statues in the United States the peaks come decades later; add dates of laws and elections, test which match, and do the same for the statues of a town you know.' },
        { num: '12.4', kind: 'Paper', name: 'Between Memory and History: Les Lieux de Mémoire', paper: { authors: 'Pierre Nora', year: 1989, title: 'Between Memory and History: Les Lieux de Mémoire', venue: 'Representations 26: 7–24', doi: '10.2307/2928520' }, introduces: [],
          deps: ['hist-12.1'], refs: ['Nora 1989'],
          pic: 'Take a flag, a street, a cookbook, an anthem and a minute of silence, and test each against Nora’s idea of a place of memory: matter, use and meaning. Remove one of the three and see whether it falls back into a mere object.' },
        { num: '12.5', kind: 'Concept', name: 'Same day, different names', deps: ['hist-12.1', 'hist-2.3'], refs: ['Tosh & Lang ch. 4'],
          pic: 'India’s 1857 is a mutiny, a revolt or a first war of independence; 26 January is Australia Day or Invasion Day. Swap the name in a news item and compare what the rest seems to say. Then trace who first used each name and when it spread.' },
        { num: '12.6', kind: 'Concept', name: 'Invented traditions', deps: ['hist-3.2', 'hist-12.1'], refs: ['Hobsbawm and Ranger 1983'],
          pic: 'Guess the age of ceremonies, costumes and customs that feel ancient, then open the first dated evidence for each. Sort the results into invented, revived and slowly changed, and argue when “invented” is a fair word and when it is an insult.' },
        { num: '12.7', kind: 'Paper', name: 'The Invention of Tradition', paper: { authors: 'Eric Hobsbawm and Terence Ranger (eds)', year: 1983, title: 'The Invention of Tradition', venue: 'Cambridge University Press, 1983 (the DOI is that of the 2012 reissue)', doi: '10.1017/CBO9781107295636' }, introduces: ['hist-12.6'], deps: ['hist-12.6'], refs: ['Hobsbawm and Ranger 1983'], pic: 'Use Ranger’s case of colonial Africa. Compare what officials wrote down as “customary law” with earlier and later testimony, see who gained when custom became fixed, and find a case in which people reshaped the invention for their own ends.' },
        { num: '12.8', kind: 'Method', name: 'One war in two schoolbooks', deps: ['hist-5.1', 'hist-12.2'], refs: ['Joint textbook projects, France–Germany and China–Japan–South Korea', 'Tosh & Lang ch. 4'],
          pic: 'Compare lessons on one event from two countries: lines given, verbs used, who acts and who only suffers. Then try to write a page that readers on both sides could accept, and note the sentence on which it breaks.' },
        { num: '12.9', kind: 'Method', name: 'Forty words for a museum label', deps: ['hist-2.1', 'hist-7.5'], refs: ['Digital Benin (open catalogue)', 'Tosh & Lang ch. 14'],
          pic: 'A brass plaque from the Kingdom of Benin came to Europe after the British attack of 1897. Write its label in forty words, choosing among maker, meaning, court history, looting and claim for return. Compare it with real labels and catalogue entries from different decades.' },
        { num: '12.10', kind: 'Concept', name: 'Four kinds of truth in a commission', deps: ['hist-6.5', 'hist-7.5'], refs: ['Truth and Reconciliation Commission of South Africa, Report, vol. 1', 'MIT 21H.390 week 10'],
          pic: 'South Africa’s commission spoke of forensic, personal, social and healing truth. Read extracts from its public hearings and decide which kind each serves. Then change the task to a trial or a history book and see what must be left out.' },
        { num: '12.11', kind: 'Event', name: 'Footnotes in court: Irving v Lipstadt (2000)', deps: ['hist-5.11', 'hist-5.6'], refs: ['Irving v Penguin Books and Lipstadt [2000] EWHC QB 115'],
          pic: 'A denier of the Holocaust sued a historian for calling him one, and lost because his footnotes were followed. Check quotations against their originals, tag each change, and see that the errors all lean one way. Chance slips would not do that.' },
        { num: '12.12', kind: 'Method', name: '“Another Munich”? Testing a lesson from the past', deps: ['hist-9.6', 'hist-8.4'], refs: ['Neustadt and May, Thinking in Time', 'Tosh & Lang ch. 4'],
          pic: 'A leader says the crisis of today is just like one of the past. List likenesses and differences before you list lessons, then swap in another past case that fits as well and recommends the opposite. Decide how much weight either can bear.' },
      ],
    },
  ],
};
