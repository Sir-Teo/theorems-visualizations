// Religions and Worldviews, chapter 1, part c: 1.8 to 1.10. Views in ch01c.viz.js, models in ch01c.model.shared.js, data in ch01c.data.shared.js.
import { asadViz, listsViz, voicesViz } from './ch01c.viz.js';

const LT = 'https://human.libretexts.org/Bookshelves/Religious_Studies/', PEW = 'https://www.pewresearch.org/religion/2025/06/09/', NPNF = 'https://www.newadvent.org/fathers/';
const RULE = 'https://www.gutenberg.org/cache/epub/50040/pg50040.txt', JAMES = 'https://www.gutenberg.org/cache/epub/621/pg621.txt';

export default {
  collection: 'relig', chapter: 1,
  items: [
    {
      num: '1.8', kind: 'Concept', name: 'The “world religions” list (contested)',
      deps: ['relig-1.1', 'relig-1.3'], tags: ['world religions', 'classification', 'textbooks'],
      credit: 'Lists by F. Max Müller (1870), C. P. Tiele (1877), C. C. Bonney (1893) and four open textbooks',
      refs: ['OHSR ‘Postcolonialism’ (syllabus guide; not read for this page)', 'Müller, Introduction to the Science of Religion, end of lecture 1', 'Tiele, Outlines of the History of Religion, 4th ed. 1888, preface and p. 4', 'Barrows (ed.), The World’s Parliament of Religions, 1893, vol. 1, about p. 70', 'Pew Research Center 2025, How the Global Religious Landscape Changed From 2010 to 2020', 'Government of India 2015, Census 2011 by religious community'],
      links: { 'Müller 1870': 'https://archive.org/details/introductiontos01mlgoog', 'Tiele': 'https://archive.org/details/outlineshistory00tieluoft', 'Parliament of 1893': 'https://archive.org/details/cu31924031017696', 'FSCJ textbook': `${LT}World_Religions_II_(Lumen)`, 'Lumen textbook': `${LT}World_Religions_I_(Lumen)`, 'Ondich and Cory': 'https://pressbooks.ulib.csuohio.edu/understandingreligion', 'Burke': `${LT}Scriptures_of_the_Worlds_Religions_(Burke)`, 'Pew, overview': `${PEW}how-the-global-religious-landscape-changed-from-2010-to-2020/`, 'Pew, other religions': `${PEW}other-religions-population-change/`, 'Pew, Asia and the Pacific': `${PEW}religion-in-asia-and-the-pacific/`, 'census of India 2011': 'https://pib.gov.in/newsite/PrintRelease.aspx?relid=126326' },
      statement: String.raw`Courses on “world religions” often work from a short list: Christianity, Islam, Hinduism, Buddhism, Judaism, and a few more. Nobody has decreed this list. Every version of it follows some rule, spoken or not: many followers, a sacred book, wide spread, or what earlier books contained.

Compare eight lists made between 1870 and 2025. Of the 17 names on them, only **three** are on all eight, and **six** are on just one. Any rule that keeps some names drops others:
- By number of people, “no religion” is third, with about 1.9 billion. None of the four textbooks here gives it a chapter of its own.
- By a sacred book, whatever is handed down by voice and practice falls out.
- By number of lists, the past decides.
So a list answers a question. Read it with its rule beside it.`,
      idea: String.raw`In 1870 Max Müller counted eight religions with sacred books and wrote that with them “the library of the Sacred Books of the whole human race is complete”. A tradition without a book had no place in that library. Tiele set out three “universal religions” in 1877: Buddhism, Christianity and Islam.

At the Parliament of Religions in Chicago in 1893, Charles Bonney’s opening address named twelve themes. Three of them were Christian: Catholicism, the Greek Church and Protestantism. (They count as one name here.) A list also hides **who speaks**. Jains are not in Bonney’s sentence, yet Virchand A. Gandhi spoke for them there. Native American religion was on the programme too, but in a paper by an anthropologist, Alice C. Fletcher.

A “rest” row is no neutral place either. Pew puts Sikhs, Jains, Daoists, Baha’is and many more into “other religions”, 172 million people, and says itself that they may not share beliefs and practices. India alone counted 20.8 million Sikhs in 2011, more than the 14.8 million Jews in the world, who have a line of their own.`,
      caption: String.raw`**Your list against eight:** the page starts with every name found on five lists or more. Which names would you put in or take out? Tap a row, or use the slider and the button, and watch which list comes closest to yours. Then slide from one list to eight. At one the closest is the broadest textbook, by Ondich and Cory; at eight it is Tiele’s three religions of 1877.
**Rebuild it by a rule:** start with the number of people and raise the bar from 10 to 20 million. Judaism falls out while Sikhism stays, the reverse of most lists. Then choose the weight in one region, and last the sacred book. Under the first two rules look at the grey group: these names cannot be judged, because we have no figure.
**Words in one book:** give the space by followers instead of equally. At 100% the chapter on Judaism shrinks to 77 words. Up to about 30% almost nothing changes in the count of moved words. So this book lies nearer to equal chapters than to a head count.`,
      scope: String.raw`**The lists.** Eight lists that we could open, not a sample of all textbooks. They are not of one kind: contents pages, a sentence in a speech, a scholar’s class of “universal” religions, the groups of a population study. Tiele’s book itself describes many more religions than three. Only separate entries count; a tradition may still be treated inside a chapter. The FSCJ book has one chapter for Confucianism and Daoism; both are marked. “Indigenous traditions” stands for a part on “Tribal Traditions: Africa, Australia and the Americas”: one entry for three continents.

**Followers** are Pew’s estimates of how people identify in 2020, rounded, not of belief or practice. Sikhs and Jains have only the Indian count of 2011 here, a lower limit. The shares for Asia and the Pacific of Hindus and of people without religion are our divisions of rounded numbers.

**Words** are our machine count of the FSCJ book as it stood online on 24 December 2026, without the credits at the page ends: 40,475 in seven chapters. The two chapters without a follower figure (Confucianism and Daoism, Shinto) are left out of the comparison. Uneven space is no proof of bias. Influence on other traditions, the aim of the course, the authors’ knowledge and the free texts from which the book was partly built also decide.

**Age** is not offered as a rule: when a tradition began is itself disputed. Historians also argue about the list’s own past; Tomoko Masuzawa’s book *The Invention of World Religions* (2005) is a starting point, which we have not read.`,
      viz: listsViz,
    },
    {
      num: '1.9', kind: 'Paper', name: 'Anthropological Conceptions of Religion',
      paper: { authors: 'Talal Asad', year: 1983, title: 'Anthropological Conceptions of Religion: Reflections on Geertz', venue: 'Man 18 (2): 237–259', doi: '10.2307/2801433' },
      introduces: [],
      deps: ['relig-1.1', 'relig-1.2'], tags: ['definition of religion', 'power', 'Geertz', 'monasticism'], credit: 'Talal Asad, 1983, on Clifford Geertz, 1966',
      refs: ['Asad 1983: only the author’s abstract was read, not the article', 'Geertz, Religion as a Cultural System, in The Interpretation of Cultures, 1973, pp. 89–92, 109–110, 112, 125', 'The Rule of St Benedict, tr. L. J. Doyle, 1948', 'W. James, The Varieties of Religious Experience, 1902', 'Thomas à Kempis, The Imitation of Christ, tr. W. Benham', 'The Doctrines and Discipline of the Colored Methodist Episcopal Church, 1918', 'Maruyama 2024, English abstract', 'OHSR ‘Postcolonialism’ (syllabus guide; not read for this page)'],
      links: { 'Asad 1983, abstract': 'https://api.openalex.org/works/doi:10.2307/2801433', 'Geertz’s essay': 'https://faculty.washington.edu/ewebb/R504/Geertz.pdf', 'Rule of Benedict': RULE, 'James': JAMES, 'Imitation of Christ': 'https://www.gutenberg.org/ebooks/1653', 'Methodist Discipline of 1918': 'https://www.gutenberg.org/ebooks/66484', 'Maruyama 2024': 'https://www.jstage.jst.go.jp/article/rsjars/98/3/98_25/_article/-char/en' },
      statement: String.raw`Clifford Geertz defined a religion in five parts: (1) symbols that (2) give people strong and lasting moods and motivations by (3) forming ideas of a general order of existence and (4) making these look like fact, so that (5) the moods seem uniquely realistic.

Talal Asad’s article of 1983 answers this definition. Its abstract makes three claims:
- the definition stresses meaning and “omits the crucial dimension of power”;
- it ignores the social conditions under which knowledge is made;
- it seems plausible at first because it resembles the “privatised forms of religion” of modern Christian society, where religious institutions no longer produce much power or knowledge.
Asad looks to medieval Christianity for comparison, and asks scholars to study the historical conditions of particular practices. This page tests the first and third claim on texts you can check.`,
      idea: String.raw`Take a monastery under the Rule of Benedict (6th century). It has symbols, moods and an order of existence. It also has an abbot, a timetable, a promise of obedience and penalties. On this view the right disposition does not simply flow from symbols. It is trained: at the end of the ladder of humility the monk acts from love “as though naturally and by habit” (chapter 7).

Now take the religion that William James chose to study in 1902: the experiences of “individual men in their solitude”. Church organisation is left out on purpose. The five parts fit it without much strain.

**The other side.** Geertz does write about authority. On pp. 109–110 religious belief rests on “a prior acceptance of authority”; Geertz calls the wording Christian, and adds that authority takes other forms elsewhere: tradition, mystical experience, an extraordinary person. The essay ends by asking for a second stage of study, which relates the symbols to social structure (p. 125). What it does not make part of religion is who may command and punish. And the Rule itself looks inward too: obeying “with an ill will” is not acceptable to God (chapter 5).`,
      caption: String.raw`**Sort the passages:** 14 short passages, eight from the Rule and six from James. Seven are sorted already, as we read them; answer two questions for the others. There is often more than one good answer. Then describe religion first by the five parts alone, next with Geertz’s pages on authority, and last with power as a part of its own. Watch how much of each book is left over. Press “Sort all as we do” to compare: the five parts alone cover 2 of 8 passages from the Rule and 4 of 6 from James; with power added, 8 of 8 and 5 of 6.
**Then test our counting rule,** because it makes most of that gap. A passage counts as covered only if the description also has room for the power in it: the abbot in the place of Christ is a symbol, and is still left over. Go back to the five parts alone and let any of them be enough. Now it is 6 of 8 and 5 of 6.
**Count the words:** the whole texts, not chosen passages. Geertz’s essay lies near the books on the inner life, and far from the Rule. But so does the *Imitation of Christ*, written in the 15th century by Thomas à Kempis, a canon who lived in a monastery; and a Methodist church’s book of 1918 lies beside the Rule. In these five texts the kind of book matters more than the century. Leave out one kind of word at a time and see whether the picture holds.`,
      scope: String.raw`**Not read.** The article itself is behind a paywall; we read its abstract. What the abstract argues at length we cannot show, and nothing here refutes or proves the article. A later version (1993) differs, and we did not use it. A study by Takao Maruyama (2024), of which we also read only the abstract, sets out the critique and then takes a new look at Geertz with the criticism included.

**The passages** were chosen by us, and that decides much. James left institutions out, so few passages there can name a power. One of ours does: James’s report on obedience in Catholic discipline. Not every monk lived by the Rule as written, and most modern believers are not solitary.

**How it is counted.** At first a passage is covered if you gave it one of the five parts, or a power that the description includes, and if no power in it goes beyond the description. This rule takes Asad’s side in advance: it treats power as something a definition must name. The other setting takes Geertz’s: a passage under one of the five parts is covered, whatever power is in it. The five parts alone include none; the pages on authority include accepted authority, not commands or penalties.

**Word counts** are ours, of forms and not of senses: “superior” may be an adjective, and an essay on theory is no prayer book. The Rule, and the *Imitation*, are counted in English translations; Geertz’s essay from a scan, so a few words may be misread. The church of 1918 is today the Christian Methodist Episcopal Church; the title in the references is that of the time.

**Two aims.** Geertz wrote that definitions “establish nothing” in themselves but can guide thought (p. 90). Whether one definition should serve all times, or each time needs its own account, is still argued.`,
      viz: asadViz,
    },
    {
      num: '1.10', kind: 'Principle', name: 'No tradition speaks with one voice',
      deps: ['relig-1.5'], tags: ['images', 'councils', 'generalisation', 'sources'],
      refs: ['OHSR ‘Tradition and Innovation’ (syllabus guide; not read for this page)', 'Dale, The Synod of Elvira, 1882, canon XXXVI and Note A', 'Epiphanius, letter to John of Jerusalem, 9', 'Gregory I, Register IX.105 and XI.13', 'John of Damascus, On Holy Images, tr. Allies, 1898, part I', 'Second Council of Nicaea, decree and the definition of 754', 'Calvin, Institutes I.11, tr. Allen, 1813', 'Council of Trent, session 25, tr. Waterworth, 1848', 'The Lotus Sūtra, tr. Kern, 1884, chapter II', 'S. L. Huntington 1990, Early Buddhist Art and the Theory of Aniconism'],
      links: { 'synod of Elvira': 'https://archive.org/details/synodofelvirachr00dale', 'Epiphanius': `${NPNF}3001051.htm`, 'Gregory, IX.105': `${NPNF}360209105.htm`, 'Gregory, XI.13': `${NPNF}360211013.htm`, 'John of Damascus': 'https://www.gutenberg.org/cache/epub/49917/pg49917.txt', 'councils of 754 and 787': `${NPNF}3819.htm`, 'Calvin': 'https://www.gutenberg.org/cache/epub/45001/pg45001.txt', 'Council of Trent': 'https://history.hanover.edu/texts/trent/ct25.html', 'Lotus Sūtra': 'https://archive.org/details/saddharmapundar00cambuoft', 'Huntington 1990': 'https://buddhism.lib.ntu.edu.tw/FULLTEXT/JR-ADM/huntin.htm' },
      statement: String.raw`“Christians believe …” and “Buddhists believe …” claim to speak for everybody. A tradition is a long conversation among people who disagree, and one voice from inside is enough to break a sentence that begins with “all”.

Ask nine Christian texts from about 305 to 1563 about pictures. Each counts as one voice here, though Gregory of Rome wrote two of them. The question has four steps: may pictures be made, be shown in a church, be honoured, be worshipped as God is?
- **In a church:** 5 allow it, 4 refuse it.
- **Honour:** 3 allow it, 4 refuse it, 2 do not say.
- **Worship due to God alone:** all nine refuse it, some only by implication.
So a tradition can disagree on one step and agree on the next. An honest sentence says **who, when and where**. A longer stretch of time can break an “all”; it can never mend one.`,
      idea: String.raw`The yes-or-no question “may images be used in worship?” hides the argument. In 599 Gregory of Rome praised a bishop for forbidding people to adore pictures, and blamed the same bishop for breaking them. Is that a yes or a no? On a ladder of steps the position is clear: pictures teach, and that is where Gregory stops.

Voices on opposite sides also start from the same belief. For the council of 754, painting Christ insults the Incarnation. For John of Damascus, God can be painted *because* God became flesh.

They are not nine independent witnesses. They quote and answer each other. John answers those who quote Epiphanius, the council of 754 condemns John, and Nicaea refutes that council. Calvin quotes Elvira, appeals to Epiphanius, and rejects Gregory and Nicaea; Trent cites Nicaea. The disagreement holds the conversation together.

**Not only Christians.** The Lotus Sūtra (chapter II, translated by Kern) says that those who made images of the Buddhas have all reached enlightenment, even boys who scratched them on a wall. Art historians long thought that the earliest Buddhist art avoided the figure of the Buddha as a rule. Susan Huntington disputes this, and reports one single, indirect trace of a ban, in the monastic rules of one school.`,
      caption: String.raw`**Nine voices:** move through the voices and read each passage. Green shows how far it lets a picture go, red where it stops. The purple arcs lead from a voice to an earlier one that it speaks of; those of the voice shown are bold. If you read a passage differently, change the two answers below: every count on this page follows your reading.
**Write one sentence:** the start is “All 9 voices … may be honoured”, and it fails. Try to make it true. Narrow the time or the place, choose another step, or put “some” for “all”. In the triangle each square is one run of voices. With “all”, an orange square has only orange (or empty) squares above it that contain the same voices: more voices never mend it.
**Quote only a few:** how easily does a tradition seem united? Take “be shown in a church” and quote two voices: 16 of the 36 pairs agree, 44%. With three it is 17%, with five under 1%. (With Gregory counted once: 12 of 28 pairs, 43%, and 14% for three.) Then take “be worshipped as God is”: here even nine agree.`,
      scope: String.raw`**Who is missing.** Eight of the nine texts come from bishops, councils or a monk, one from a reformer; all named authors are men. Nothing here tells how many Christians held which view, or what lay women and men did. There is a gap of almost 800 years between 787 and 1559, and no Orthodox voice after 787. We chose the nine; other choices give other counts. **Gregory’s two letters** count as two. Counted once, it is 4 to 4 on pictures in a church, not 5 to 4.

**Our reading.** The steps are ours. We count a voice that allows a step as allowing the lower ones, and one that refuses a step as refusing the higher ones. “Honour” and “worship” translate several Greek and Latin words; the council of 787 separates *proskynesis* from *latreia*. In Gregory’s letters “adore” may cover bowing.

**Single texts.** Elvira: the date is uncertain, and scholars have long argued about the purpose of the canon. Epiphanius’s letter speaks of one curtain and of others like it. The council of 754 met at Hieria near Constantinople and is known through its opponents. Calvin allows pictures of visible things, never of God. The words that the council of 754 quotes under the name of Epiphanius are called spurious in the edition we cite; John too calls such a work a forgery. The arcs show only links found in the texts linked here. The dates 394, 599, 600, 754, 787 and about 730 are the usual ones; the passages do not print them.

**The chance** in the last view counts every choice of voices alike. Nobody quotes by drawing lots: writers pick the voices they know or need, and that can make agreement look larger still.

**One Buddhist set is missing.** We did not complete a series of dated Buddhist sources, so that example stays a sketch; the vinaya passage was not read, nor were defenders of the older theory.`,
      viz: voicesViz,
    },
  ],
};
