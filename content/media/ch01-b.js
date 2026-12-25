// Media, Journalism and Libraries, chapter 1, part b: 1.5–1.8. Views in ch01b.viz.js, models in ch01b.model.shared.js, data in ch01b.data.shared.js.
import { drumViz, surfaceViz, codexViz, certificateViz } from './ch01b.viz.js';

const BOOK = 'Suarez & Woudhuysen (eds), The Book: A Global History (syllabus guide; not read for this page)';
const FI = 'https://books.openbookpublishers.com/10.11647/obp.0025.pdf', ISAW = 'https://dlib.nyu.edu/awdl/isaw/isaw-papers/29-2';

export default {
  collection: 'media', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Phenomenon', name: 'Talking drums: why the phrases are long',
      deps: ['ling-1.15', 'info-1.6'], see: ['alg-8.4'], tags: ['drum language', 'tone', 'redundancy'],
      credit: 'Drummers of the Kele and many other peoples; described by John Carrington, 1944 and 1949',
      refs: ['Finnegan 2012, Oral Literature in Africa, 2nd ed., ch. 17', 'Carrington 1949, Talking Drums of Africa (not read; known from Finnegan)', 'Seifart, Meyer, Grawunder & Dentel 2018, Reducing language to rhythm (abstract read)', 'Max Planck Society, press release of 25 April 2018', BOOK],
      links: { 'Finnegan, Oral Literature in Africa': FI, 'drummed Bora (abstract)': 'https://dare.uva.nl/id/2bbaca2b-5366-47ed-be36-c321bd7feddc' },
      statement: String.raw`In a tone language the pitch of each syllable, high or low, is part of the word. A talking drum plays the pitch and the rhythm and drops the vowels and consonants. So many words sound alike. In Kele (Congo) the words for manioc, plantain, above and forest have the same tones and the same rhythm. The drummer therefore plays a fixed longer phrase in place of the bare word, such as “the manioc which remains in the fallow ground”.
Counting shows why length helps. With two tones, $n$ beats make at most $2^n$ patterns. Suppose a list has $V$ meanings and each gets a random phrase, high and low equally likely. The average number of **other** meanings with the same $n$ beats is
$$\frac{V-1}{2^n}.$$
To give every meaning its own phrase of $n$ beats you need at least
$$n\ge\log_2V.$$`,
      idea: String.raw`Each new beat halves, on average, the meanings that still fit. For 1,024 meanings the average number of rivals is 4.0 after 8 beats, 1.0 after 10 and 0.25 after 12. Ten beats are the least that can do, and only if someone designs the phrases so that no two agree. Phrases that grew by custom need more.
If one tone is much more common, a beat tells less, and the phrases must grow. If pauses between beats carry information too, they can shrink.
**Saying a word again is another device.** It helps against a beat that was misheard. It cannot separate two words with the same tones, because the repeated beats are the same for both. New syllables do both jobs. Still, drummers do repeat, and Finnegan names both causes of the length: stock phrases, and repetition “necessary to make the meaning clear”.`,
      caption: String.raw`**Eight words:** drum manioc as a bare word: four words fit. Drum it three times: still four. Now use its stock phrase: one is left. Then drum above or forest. Our source gives no phrase for them, and they stay a pair. Now drum the bare word above and let the listener rule out food: four become two. Drum manioc to this listener, and the true word is lost.
**A long list:** move the beats and watch the green squares go. The dashed line is the average, your phrase is one case. Make low beats more common, then let four kinds of pause count as well. Shorten the list: few expected messages need few beats.
**Misheard beats:** compare 8 beats drummed three times with 24 new beats. Set the noise to 0: repetition then gains nothing. Lengthen the phrase and the dashed ceiling rises.`,
      scope: String.raw`**What is real, what is invented.** The glosses and stock phrases are quoted from Finnegan’s book after Carrington. The beats on this page are **invented**: the sources we read print no tones. The long list and its phrases are random patterns made here.
**Not a secret code.** The drum follows the tones of the spoken phrase. The Kele instruments are slit gongs of hollow wood, not skin drums. Listeners also know what is usually announced: births, deaths, hunts, wrestling matches.
**Rhythm.** For the Bora of the Amazon, Seifart and co-authors find four rhythmic units in the pauses, and say that the two tones separate only a few words. We let the four be equally common, which is our assumption. Bora announcements have on average 15 words and 60 beats, about one beat for each syllable.
**The noise model** has independent errors, 5 to 30% being our choice, equal tones, and a listener who picks the best match and draws lots between equals. Averages are over random phrase lists.
**The rule of eight** drummed words for one spoken word is often repeated. We did not find its source and do not use it.`,
      viz: drumViz,
    },
    {
      num: '1.6', kind: 'Concept', name: 'Clay, bamboo, palm leaf or birch bark?',
      deps: ['tech-3.6', 'tech-3.7'], see: ['prob-4.3.8a'], tags: ['writing materials', 'survival', 'copying'],
      credit: 'Survival by chance copying: a standard birth-and-death process',
      refs: [BOOK, 'Mendoza 2017, The Novgorod Birch-bark Manuscripts, manuscript cultures 10', 'Gardner-Thorpe, Birchbark Letters in Kyivan Rus’, Harvard', 'Francis 2018, Tamil palm-leaf manuscripts (conference abstract)', 'Radner 2015, Royal Pen Pals', 'Zhong and others 2026, J. Fungi 12, 66 (parts read)', 'Johnson 2025, ISAW Papers 29-2', 'Arkeonews, report on a lecture by A. Gippius'],
      links: { 'Novgorod birch bark': 'https://www.csmc.uni-hamburg.de/publications/mc/files/articles/mc10-mendoza.pdf', 'birchbark letters (Harvard)': 'https://histecon.fas.harvard.edu/visualizing/birchbark', 'Tamil palm leaf': 'https://www.csmc.uni-hamburg.de/publications/conference-contributions/files/francis-abstr.pdf', 'Assyrian letters': 'https://epub.ub.uni-muenchen.de/27226/1/Radner_Official_Epistolography_2015_Royal_Pen_Pals.pdf', 'Zoumalou slips': 'https://www.mdpi.com/2309-608X/12/1/66', 'Zoumalou land rents': 'https://dsprojects.lib.cuhk.edu.hk/en/projects/economic-changes-during-the-jiahe-period/introduction/', 'latest Novgorod finds': 'https://arkeonews.net/archaeologists-confirm-birch-bark-writing-continued-in-medieval-novgorod-after-moscow-annexation/' },
      statement: String.raw`People wrote on what was near and cheap. How long the writing lasts is a different question, and it has two answers.
**The object** lasts if it is durable in use, or if it is lost in ground that keeps it and someone digs there.
**The text** can outlive every object, if it is copied in time. Let one copy stay in use for $L$ years on average, and let $r$ new copies be made from it in that time. With copying and loss at constant random rates, and no limit on time or number, a text that starts with one copy is saved with chance
$$P=\begin{cases}0&r\le1\\[2pt]1-\dfrac1r&r>1.\end{cases}$$
$L$ is not in the formula. It sets only the pace.`,
      idea: String.raw`Take a hymn on palm leaf. Francis writes that in the climate of India the leaf does not last more than 100 to 200 years, so most Tamil manuscripts we have are of the 19th and 20th centuries. Yet the hymn studied may be of the 7th century. No early leaf was kept; the **text** was, by copying.
Now take a note on birch bark in Novgorod. It was read and thrown away, and nobody copied it. Wet ground without air kept part of the bark, and archaeologists dug there on a large scale. The **object** was kept, by accident.
Why does $1/r$ appear? Let $q$ be the chance that a line of copies dies out. The next event is a loss with chance $\frac1{1+r}$, or a copying with chance $\frac r{1+r}$, and then two lines must both die. So $(1+r)\,q=1+r\,q^2$. The solutions are $q=1$ and $q=1/r$.`,
      caption: String.raw`**A thousand years:** each row is one text that began with one copy. At the start it is a holy text on palm leaf, copied twice in the life of a leaf: about half the rows live, hardly any first copy does. Let copying stop in year 500: more are lost. Set it back to never, and give the holy text to each surface: the short-lived ones do about as well as parchment. Then choose a letter on birch bark. No row stays blue to the end, and what is known comes from the ground alone. Raise the part dug up. (Choosing a surface or a job sets the sliders to our values; you may change them.)
**From finds to letters:** 1,237 sheets had been found in Novgorod by 2025. Drag the gold point, or use the sliders: the finds alone cannot tell how many were written. Then make the chance elsewhere smaller. From a factor of about 8 on, Novgorod no longer wrote more than the other nine towns together.`,
      scope: String.raw`**Sourced:** the 100 to 200 years of palm leaf (the abstract prints “100 to 200 hundreds”, a slip); birch bark free and at hand, parchment dear; most bark notes under about 20 words; 678 of 762 letters of about 1100 to 1300 from Novgorod. Clay letters of the Assyrian kings were about the size of a mobile phone; some 2,800 come from palaces in Nineveh. Slips from Zoumalou in Changsha, found in a well in 1996, list fields and rents of the 3rd century.
**Ours, not measured:** every other life, all copying rates, what the ground keeps, and what has been dug. The ground in Madurai is set to keep nothing. The names of towns stand for such settings, not for results about them.
**The model** allows at most 60 copies at once and runs for 1,000 years, so its curve lies above $1-1/r$ near $r=1$, where dying out takes long. Real copying came in waves; fires and closed libraries strike many copies together. That is worse for a text than single losses at the same rate.
**Left out.** For hides in Oaxaca we could read no first-hand source with figures. Cost is told in words only: we found no comparable prices.`,
      viz: surfaceViz,
    },
    {
      num: '1.7', kind: 'Invention', name: 'The codex replaces the roll',
      deps: ['media-1.6'], see: ['algo-1.5'], tags: ['codex', 'papyrus roll', 'rival explanations'],
      credit: 'Unknown makers; first named in poems of Martial, late 1st century CE',
      refs: ['Johnson 2025, chapter on bookrolls and codices, ISAW Papers 29-2', 'Skeat 1990, Roll versus Codex: A New Approach?, ZPE 84', 'ISAW Papers 29-3, on codices from Oxyrhynchus (one paragraph and notes read)', BOOK, 'Michigan SI 633 (syllabus guide; not read for this page)'],
      links: { 'Johnson, ISAW Papers 29-2': ISAW, 'Skeat 1990': 'https://www.uni-koeln.de/phil-fak/ifa/zpe/downloads/1990/084pdf/084297.pdf', 'codices from Oxyrhynchus': 'https://dlib.nyu.edu/awdl/isaw/isaw-papers/29-3' },
      statement: String.raw`A **roll** is one long strip, read by winding. A **codex** is a stack of folded leaves held at one edge: our book. Among books found in Egypt, codices are about 3% in the 2nd century CE, 22% in the 3rd and 80% in the 4th.
**Finding a place.** In a roll of length $L$ the hands must travel the distance. For five random passages, starting at the beginning, the mean way is
$$\frac L2+4\cdot\frac L3=\frac{11}6L$$
in the order asked, and $\frac56L$ in order of place. A codex can be opened anywhere. If the reader can tell before from after, halving finds one of 63 openings in at most 6 tries.
Three reasons are often given for the change: handiness, price and Christian habit. Each can be tested, and **none is proved** to be the cause.`,
      idea: String.raw`**Handiness** depends on the task. For reading straight through, the roll loses nothing. T. C. Skeat, who tried it, found re-winding easy and quick, and on a roll of 2 m could see four or five pages at once. William Johnson, who practised with rolls, calls most of the codex’s supposed advantages exaggerated.
**Price:** a codex is written on both sides. But Johnson holds that the cost of material hardly troubled the well-off owners of rolls, and a codex needed planning, sewing and binding.
**Christian habit** was strong: of about 150 early copies of New Testament and similar texts only 5 are rolls. But Christian books were few. If only Christians had changed, codices could not be more than the Christian share of all books, about 9% in the 3rd century. The chart shows 22%.
Johnson points to a fourth reason: a change in who used books, and why. Early codices are mostly in plain, quick hands.`,
      caption: String.raw`**Handiness:** compare the metres of the roll with the openings of the codex. They are different units, so you set the pace: how long one opening takes. Change the task to “in order of place”, then to “read straight through”: the roll gains. Go back to “as asked” and take away the sense of before and after: halving fails, and the codex must be leafed through. Last, hunt a passage yourself.
**Price:** at first the codex is cheaper by 10. Make papyrus a smaller part of the price, or the extra work larger, until it is dearer. The sum does not know the century.
**Christian habit:** in the 3rd century, with all Christian books and no others as codices, the forecast is 13 points too low. Raise “all other books” until it fits: about 14%. Now go to the 4th century: about 63% is needed. Other readers changed too.`,
      scope: String.raw`**The chart** has no numbers on its axis. We measured the bars in the picture, so only ratios count, to about one point. The books are those found in **Egypt**, mostly Greek and Coptic, from the Leuven Database of Ancient Books (seen by Johnson in 2016). Most are dated by handwriting, often only to a century, which is a far larger error; early dates of Christian codices tend to be set too early.
**Christian share of all books:** read off for the 3rd to 6th centuries. For the 4th we read 46%, while Johnson’s text says about 40%. For the 2nd we put the Christian codices alone, under 1%.
**The first codices were mostly papyrus.** Parchment leads from the 5th century on. By Johnson, the early codices do not show that Christians introduced the form: in the late 2nd and 3rd centuries non-Christian ones outnumber Christian ones by almost 2 to 1.
**The race** gives both books the same text; a real roll held less than half of what a codex does. Nobody measured the pace. The codex count leaves out putting the book down and picking it up. **The price** is our arithmetic: only the 40 to 70% written front of a roll is from a source.`,
      viz: codexViz,
    },
    {
      num: '1.8', kind: 'Method', name: 'Licensed to transmit: hearing certificates',
      deps: ['media-1.7', 'soc-2.1'], tags: ['manuscripts', 'transmission', 'Arabic', 'Damascus'],
      credit: 'Scholars and scribes of the Arabic manuscript world, at its height in the 12th to 15th centuries',
      refs: ['Leder, al-Sawwas & al-Sagharji 1996, register of Damascene certificates (not read; known from Sublet and Seidensticker)', 'Seidensticker 2015, Audience Certificates in Arabic Manuscripts, manuscript cultures 8', 'Sublet 2000, review of the register of 1996', 'Hirschler & Aljoumani 2025, Audition Certificates Platform, version 5.0'],
      links: { 'Seidensticker 2015': 'https://www.csmc.uni-hamburg.de/publications/mc/files/articles/mc08-seidensticker.pdf', 'review by Sublet': 'https://www.ifao.egnet.net/bcai/16/30', 'Audition Certificates Platform': 'https://www.fdr.uni-hamburg.de/record/18150' },
      statement: String.raw`A **hearing certificate** (Arabic *samāʿ*) is a note in a manuscript that records a session at which the book was read aloud. It names the teacher in authority and the listeners. Often it adds the reader, the writer of the list, the place, and the ages of children. The date is obligatory.
A person who was present could later teach the text. So the notes join into **chains** back to the author. A chain holds only if every link does:
- teacher and pupil are both alive at the date
- the teacher heard the text before that date, from someone who also belongs to the chain
- the date itself is possible
A possible link is not yet a true one. An impossible link shows that something is wrong, not what.`,
      idea: String.raw`A chain is a path in a network whose links have dates, and the dates must rise along it. That is why one lost note can leave later licences without support.
Long lives make short chains. A child who hears at 5 and teaches at 80 bridges 75 years. Then 7 links are enough for 500 years, against 17 if a link lasts 30 years. This may be one reason why children were brought to sessions and very old teachers were sought; we have not tested it.
Many notes give the weekday as well as the date, and a table of the Islamic calendar gives it again. In 2,865 notes the two agree in 53.5% of cases and are at most one day apart in 88.7%. Pure chance would give 14.3% and 42.9%. One day off is normal: a month began when the new moon was seen, and the day began at sunset.`,
      caption: String.raw`**The chain:** certificate 4 is chosen, in which Zaynab teaches Maryam. Move its date 30 years later: Zaynab is dead, and all that follows from it hangs in the air. Move it back to 0 and mark the certificate as lost. Do the same with the others: how many licences rest on each? Then hide the marks, choose “one false date”, and find it. Show the marks to check, choose that certificate, and move its date back until the red goes.
**Test the weekday:** the note fits its date. Now misread the year. By one year the test gives alarm; by 3, 5 or 8 years it does not. Try other dates and weekdays.
**Who was there:** choose the sessions in which a woman teaches: women’s names among the listeners rise from 1.9% to 12.8%. Then move along the list sizes (all sessions together). In long lists women appear in far fewer lists than shuffled names would give: they came to particular sessions, not to all alike.`,
      scope: String.raw`**People and certificates of the first mode are invented.** Real notes are far richer.
**Words.** A *samāʿ* records presence; an *ijāza* is a permission to transmit. Usage differs: the Hamburg platform calls both audition certificates and says that every participant gained the right to teach the text.
**The planned years 1155 to 1349** are the limits of the register of 1996: 1,350 certificates with some 8,000 people, from manuscripts in Damascus. The practice is known from the 10th century to the 20th.
**The counts** are ours, from version 5.0 of the platform (December 2025; later versions exist): 5,660 records, 1,560 of them marked as copies, so some sessions may count twice. They are **entries**, not persons: one much-heard teacher counts many times. A woman is counted only if the name begins with a “daughter of”; others are missed. Women’s names are 1.9% of listeners and 4.8% of teachers. Men and boys are the great majority.
**The weekday table** is an arithmetical calendar, not the one observed. Some days in the data are the editors’ stand-in for a phrase such as “the last ten days”. Two or three days off call for a second look; they do not prove a forgery.`,
      viz: certificateViz,
    },
  ],
};
