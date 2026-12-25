// Anthropology, chapter 1, part b: 1.5, 1.6, 1.7 and 1.12. Views in ch01b.viz.js, models in ch01b.model.shared.js, texts in ch01b.data.shared.js.
import { relativismViz, rightsViz, emicViz, functionViz } from './ch01b.viz.js';

const OS = 'OpenStax, Introduction to Anthropology', NOTREAD = '(syllabus guide; not read for this page)';
const SEP = 'https://plato.stanford.edu/entries/moral-relativism/', MAL = 'https://www.gutenberg.org/ebooks/55822', AND = 'https://www.gutenberg.org/ebooks/78356', OEAH = 'https://www.anthroencyclopedia.com/entry/human-rights', OEAE = 'https://www.anthroencyclopedia.com/entry/emic-and-etic', UDHR = 'https://www.un.org/en/about-us/universal-declaration-of-human-rights', UNH = 'https://www.un.org/en/about-us/udhr/history-of-the-declaration';
const DRESS = 'https://www.judiciary.uk/about-the-judiciary/history-of-the-judiciary-in-england-and-wales/court-dress/', WIGS = 'https://www.judiciary.uk/about-the-judiciary/history-of-the-judiciary-in-england-and-wales/history/', MER = 'https://www.d.umn.edu/cla/faculty/jhamlin/4111/Merton/Social%20Theory%20and%20Social%20Structure.htm', MEN = 'https://www.d.umn.edu/cla/faculty/jhamlin/4111/Merton/mertonnotes.html';
const ARGO = 'B. Malinowski, Argonauts of the Western Pacific (1922)', ANDA = 'A. R. Radcliffe-Brown, The Andaman Islanders (1922)';

export default {
  collection: 'anthro', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Principle', name: 'Cultural relativism as a method',
      deps: ['anthro-1.1', 'anthro-1.3'], see: ['phil-1.1'], tags: ['relativism', 'method', 'tolerance'],
      credit: 'Franz Boas and students, among them Ruth Benedict, Melville Herskovits and Margaret Mead, first half of the 20th century',
      refs: [`${OS} §1.6 ${NOTREAD}`, `Perspectives ch. 2 ${NOTREAD}`, 'Moral Relativism, Stanford Encyclopedia of Philosophy, sections 1, 2 and 8', `${ARGO}, chapters II and IV`, `${ANDA}, preface and introduction`, 'Courts and Tribunals Judiciary, History of Court Dress; Modern Court Dress'],
      links: { 'moral relativism': SEP, 'Malinowski 1922': MAL, 'Radcliffe-Brown 1922': AND, 'history of court dress': WIGS, 'modern court dress': DRESS },
      statement: String.raw`**The rule.** Before you judge a practice, find out what it is to the people who do it: the place, the aims, the alternatives, who pays and who is speaking. Hold the verdict until then.
This is a rule about the **order of work**. It does not say that all practices are equally good, and it does not forbid a verdict. Understanding and approving are two different things, and either can move without the other.
Three claims are often mixed up with the rule:
- *descriptive:* societies differ deeply on what is right
- *metaethical:* what is right depends on the society
- *normative:* we ought to tolerate those with whom we disagree
None of them follows from another without a further premise.`,
      idea: String.raw`A strange practice seen from outside has a gap in it: we do not see what it is for. We fill the gap from home, and the filling is ours. Malinowski asks of Trobriand canoe magic whether it is “a mere waste of time”, and answers “By no means”: the rites put the work in order and give it a leader. That makes the practice intelligible. It does not show that spells move a canoe.
Context can also make a practice look **worse**, when it shows who pays. A method that always ended in approval would be no method.
Why does tolerance not follow? Suppose right is what each society’s code says. A society whose code tells it to interfere is then right to do so. To get tolerance out, you must put tolerance in: as a line in both codes, or as one rule for all. The second is just what the relativist denies.`,
      caption: String.raw`**Restore the context:** choose a practice and set both dials from the first sentence alone. Then open the cards, by a switch or a tap, and set the dials again after each one. The numbers in the square show how many cards were open. Do this for two or three practices. Did your dials move together? You can also open the last card first.
**Does tolerance follow?** Each small box is one world: two invented societies, their two codes, and what is right. At the start we assume that the codes differ and that right is relative; eight worlds are left, and six of them are red. Press “Next counterexample” and read it. Now add the premise that both codes forbid interfering: the red goes. Take it back and add one rule for all instead: no world is left. Then switch off “right is relative”.`,
      scope: String.raw`**The definition is ours.** The Stanford Encyclopedia separates the claims; we found no single text that defines the method in these words. “Only then may you judge” is a rule of this exercise, not a finding about people.
**The cards are paraphrases** of the named sources and not the whole context. The Trobriand accounts are by an outsider, from 1915 to 1918, under Australian rule; the Andaman account is by an outsider beside a British prison colony. Trobriand and Andamanese people live today, and these pages do not describe their present life. We added two remarks: that a foreman might order the work, and that a voice is missing.
**Who tells the context?** People within a society disagree, and those with power may be heard first. That is our comment.
**The worlds** treat a code as four yes-or-no answers. “Interfere” is used because tolerance here means not interfering; one may tolerate and still disapprove. Most philosophers hold that relativism does not imply tolerance. Some, such as David Wong, build a link with extra principles.
Boas, Benedict and Herskovits were not read for this page.`,
      viz: relativismViz,
    },
    {
      num: '1.6', kind: 'Paradox', name: 'Relativism meets human rights (contested)',
      deps: ['anthro-1.5'], see: ['phil-4.1'], tags: ['human rights', 'relativism', 'tolerance'],
      credit: 'Melville Herskovits for the American Anthropological Association, 1947; United Nations, 1948',
      refs: ['OEA: Human rights (H. Englund, The Open Encyclopedia of Anthropology, doi 10.29164/16rights)', 'Universal Declaration of Human Rights, 1948', 'United Nations, History of the Declaration', 'Moral Relativism, Stanford Encyclopedia of Philosophy', 'American Anthropological Association 1947 and 1999 (not read; known from the quotations in Englund)'],
      links: { 'human rights (OEA)': OEAH, 'Universal Declaration': UDHR, 'history of the Declaration': UNH, 'moral relativism': SEP },
      statement: String.raw`In 1947 a statement of the American Anthropological Association asked how a declaration of rights could hold for all people and not only for Western values. In 1948 the United Nations adopted the **Universal Declaration of Human Rights**, with eight abstentions and no vote against. In 1999 the Association declared its commitment to human rights.
Must one choose between respect for cultures and rights for all? One strong answer defeats itself. Take
$$T:\ \text{nobody may condemn a practice of another society.}$$
Suppose that
- $T$ binds everyone,
- to condemn is itself a practice,
- $T$ calls those who break it wrong, and
- some society condemns another.
Then $T$ condemns that society for a practice, which $T$ forbids. Without any one of these the argument stops.`,
      idea: String.raw`The argument hits $T$ and not every form of relativism. “*We* condemn nobody” binds only the speaker. “Understand first, then judge” orders the work and forbids no verdict.
One weaker rule needs care: do not condemn what harms no one without consent. If mere condemning counts as harmless, the same trap closes again. If being condemned counts as a harm, the rule may condemn the condemners, and it is safe.
The history is not a duel of two camps either. The Declaration protects taking part in cultural life and names duties to the community. And the statement of 1947 can be read in two ways. The Stanford Encyclopedia takes it to say that values are relative and that no culture’s values can be shown to be better. Harri Englund answers that Herskovits is “too easily” called a relativist: the point was colonial rule and who had written earlier rights. Each reading has to explain the passages on which the other leans.`,
      caption: String.raw`**Three texts:** choose an earlier and a later passage, by slider or tap, and read both. Then mark how the later one stands to the earlier. Begin with “whose values?” and Article 16(2), then try Article 27(1). Your mark may differ from ours; switch ours on at the end and look for a pair on which you disagree.
**A case before the clauses:** move each clause to the side for which it speaks, or leave it in the middle. In the case of the festival a clause can speak for a whole group. Compare with our reading.
**Tolerate everything?** At the start one society condemns the others, and the strong rule contradicts itself. Switch off “who breaks the rule does wrong”: the contradiction is gone. Switch it on again and set the number of condemning societies to 0. Then raise it and try the other three rules. For “tolerate the harmless”, change whether being condemned is a harm.`,
      scope: String.raw`**Three kinds of text.** The first is an essay that Herskovits wrote for the Association’s board, published without a vote of the members, as comment on the *plan* for a declaration; it came a year before the Declaration, not after it. The second is a resolution of the General Assembly. The third is a declaration of a professional body. Matching them clause by clause is an exercise. The Association’s two texts were not read whole: we have only the words that Englund quotes.
**Our marks and our reading** of the cases are opinions about words, not law. The cases are invented. Whether a festival or a marriage is protected in a given state depends on its law.
**In the rule test** all practices are taken as harmless in themselves. Whether condemning counts as a “practice”, and whether forbidding something already means calling it wrong, are open to argument. That is why they are switches.
**Other positions.** Bernard Williams keeps relativism for ways of life that are no real option for us. Sally Engle Merry studied how activists put rights into local terms. Englund found in Malawi that translation from above can silence the poor. Englund also reports Dorothy Hodgson’s work on campaigns in Tanzania that did not hear what Maasai women themselves put first.`,
      viz: rightsViz,
    },
    {
      num: '1.7', kind: 'Concept', name: 'Emic and etic descriptions',
      deps: ['anthro-1.3', 'ling-2.1'], tags: ['emic and etic', 'description', 'kula', 'classification'],
      credit: 'Kenneth L. Pike, 1954; Marvin Harris, 1964 to 1999',
      refs: ['OEA: Emic and etic (T. Mostowlansky and A. Rota, doi 10.29164/20emicetic)', `${OS} §1.7 ${NOTREAD}`, `${ARGO}, chapters III, IV, VI and XIV`, 'Pike 1954; Harris 1979; Headland, Pike & Harris 1990 (not read; known from the entry above)'],
      links: { 'emic and etic (OEA)': OEAE, 'Malinowski 1922': MAL },
      statement: String.raw`An **emic** description uses the contrasts that count inside one way of life. An **etic** description uses a grid made beforehand, so that many ways of life can be compared.
The words come from sounds (*phonemic* and *phonetic*). *Rip* and *lip* are different words in English. The *r* of a Londoner and the *r* of a Scot sound different, but make no different word.
Any grid sorts things into kinds. For two grids over the same things, each **pair** falls into one of four cases: both grids join it, both separate it, only the insiders separate it, or only the outsider does.
The authors differ. For **Pike** emic contrasts may be unconscious and are found by analysis. For **Harris** the test of an etic statement is the community of observers, and it stands whether or not the participants agree.`,
      idea: String.raw`Pike compares the two views to the two pictures of a stereo image: each is flat, and depth needs both. An inside account without the clock and the map cannot be compared with anything. An outside account that says only “goods were exchanged” has lost the event.
Malinowski’s Trobriand Islands show it well. Shell valuables passed between *kula* partners and yams bartered for fish both move goods both ways. For the partners they are worlds apart: to conduct one’s kula like *gimwali*, barter, is a reproach.
A bare word is not yet an inside category. Trobrianders use *pokala* for tribute to a chief and also for buying an inheritance early, and keep the two apart. Malinowski warns that even his translation “owner” misleads: one canoe has several people with claims to it.
Emic is not “subjective”, nor etic “objective”. Pike held that the grid of science is one more community’s inside view. Harris denied that it is only that.`,
      caption: String.raw`**One gift, two accounts:** choose a detail of a kula gift, read it, and place it inside, outside or in both. At the right the two accounts grow, and each lists what is lost in it. Three are placed as a start; move them if you like. When all ten are placed, compare with our coding in Pike’s sense, then in Harris’s. Four details change places, among them the interval and the whole ring of islands.
**Do the two grids agree?** Each box is a pair of exchanges. At the start your grid asks only whether there is bargaining, and it joins 53 pairs that the insiders separate. Switch on the other questions. Kula and the yams for fish between partners stay joined until you ask about shell valuables. With all five questions 3 such pairs are left, and one pair is now separated that insiders join. Then take Malinowski’s own seven classes, and at last compare with the bare words: one word may join what the insiders keep apart.`,
      scope: String.raw`**Inside, seen through an outsider.** All that is said here about Trobriand categories comes from Malinowski, who lived there between 1915 and 1918 under Australian rule. Trobriand people live today and can speak for themselves; no Trobriand author was read for this page. That no partner could describe the whole ring is Malinowski’s claim.
**The coding is ours:** the fourteen exchanges, the five questions and the answers, taken from chapter VI. Where the text does not tell how a return is set, the answer is “open”. We placed the small pig in class 7 and the large pig in class 5, from the words that Malinowski reports. With these five questions no choice does better than 4 pairs out of 91; other questions might.
**A contested example.** Harris reported that farmers in southern India said male calves were simply weaker, while counts showed that more of them died, and argued that they were kept from milk where oxen had no use. We know the farmers’ view only through Harris.
Pike and Harris debated in Phoenix in 1988 and did not agree. The words are often used more loosely today, for insider and outsider.`,
      viz: emicViz,
    },
    {
      num: '1.12', kind: 'Hypothesis', name: 'What is a custom for? Explaining by function (contested)',
      deps: ['anthro-1.3', 'anthro-1.11'], tags: ['functionalism', 'explanation', 'latent function', 'cause'],
      credit: 'A. R. Radcliffe-Brown and Bronislaw Malinowski, 1922; Robert K. Merton (manifest and latent functions)',
      refs: ['Radcliffe-Brown 1935 (planned guide; not read, the book of 1922 was used)', `${OS} §3.5 ${NOTREAD}`, `${ANDA}, introduction and chapters V and VI`, `${ARGO}, chapter IV`, 'R. K. Merton, Manifest and Latent Functions, pp. 60–69 (excerpt)', 'J. Hamlin, Notes on Merton, University of Minnesota Duluth'],
      links: { 'Radcliffe-Brown 1922': AND, 'Malinowski 1922': MAL, 'Merton (excerpt)': MER, 'notes on Merton': MEN },
      statement: String.raw`**The hypothesis:** a custom is there because of what it does for the people who keep it.
**What it can show.** Suppose a village needs $F$, and custom $C$ brings $F$. Then $C$ is *enough* for $F$. It does not follow that $C$ must be there, since a custom $D$ may bring $F$ too. A custom is **indispensable** only if it alone meets some need.
**What is missing.** To explain why it is $C$ and not $D$, one needs a history, or a feedback: $C$ is kept *because* it serves. If households that have $C$ or $D$ both grow by the same factor, then for the shares $c$ and $d$
$$\frac{c_t}{d_t}=\frac{c_0}{d_0}$$
at every time $t$. The need drives both up, and the start decides which one is common.`,
      idea: String.raw`The two founders did not mean the same by *function*. For Radcliffe-Brown it was the effect of a custom on the **cohesion of the society**: ceremonies keep up the feelings on which it depends. The book says openly that it does not seek the origin of the customs. Malinowski looked at what a practice does for **people and their work**, as with canoe magic.
Merton later separated **manifest** functions, intended and recognised, from **latent** ones, which are neither. That a rain ceremony of the Hopi does not make rain, Merton argues, leaves open what it does for the group. Merton also doubted three habits of thought: that a society is one well-fitted whole, that everything in it has a function, and that a given item is indispensable. There may be substitutes.
And “good for the village” is a sum. A custom that serves the whole can cost one group more than it gains. Merton has a word for harmful effects: *dysfunction*.`,
      caption: String.raw`**Take one out:** the slider stands on the field days; press “Take it out / put it back”. All needs are still met, the landless are better off, and the boat crews are now indispensable. Choose the boat crews and remove them as well: big work is no longer done together. Now set “new arrangement for” to work. It serves as well, so the need did not explain why there were field days. Press “First village again” and change what serves what, with the need slider and the button beside it, or a tap on the table: the table is ours, and the result hangs on it.
**Why this one?** Both customs serve equally, and nearly every household ends with one of them. The feast had a quarter at the start and keeps a quarter. Change the starts: the large dot moves up or down, not left. Then let the feast bring a little extra, and last switch off the copying of what serves.`,
      scope: String.raw`**Invented.** The village, its needs, the table and the costs are ours. The needs are put in by hand; whether a real society has “needs”, and who says so, is part of the dispute. Three needs met count the same for all three groups, which real life does not promise. Of the 15 pairs of customs in the first village only 3 are critical: the two that serve the same need.
**The growth model** has one trait per household, no loss, no mixing and no chance. The 30% per generation is an assumption. Feedback may work through choice, copying or force; the model does not say which. A real functional explanation has to show it.
**Where the theory came from.** Radcliffe-Brown did fieldwork in the Andaman Islands from 1906 to 1908, beside a British penal settlement. The book itself says that the numbers of the Andamanese had been “greatly diminished” by the European occupation, chiefly through new diseases. A society under such a blow was described as a system that keeps itself in being. Andamanese people live today.
Merton’s doubts are taken from an excerpt and from course notes. The substitute argument is often credited to Carl Hempel (1959), whose paper was not read. Malinowski’s later theory of needs was not read either.`,
      viz: functionViz,
    },
  ],
};
