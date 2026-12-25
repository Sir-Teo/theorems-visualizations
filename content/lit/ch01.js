// Literature and Storytelling, chapter 1: 1.1 to 1.4. Views in ch01.viz.js, models in ch01a.model.shared.js, texts in ch01.data.shared.js.
import { changeViz, speakerViz, strangeViz, ironyViz } from './ch01.viz.js';

const GUIDE = ' (syllabus guide; not read for this page)', GUT = 'https://www.gutenberg.org/ebooks/', LHN = 'https://www-archiv.fdm.uni-hamburg.de/lhn/node/';
const SAMPSON = 'https://archive.org/stream/cu31924013436013/cu31924013436013_djvu.txt', WB = 'https://pages.mtu.edu/~rlstrick/rsvtxt/wimsatt.htm';

export default {
  collection: 'lit', chapter: 1, title: 'Reading closely',
  summary: String.raw`Close reading starts with a small question: what would change if this word were different? The chapter begins there, with drafts and rival wordings, and then asks who is speaking, how a strange description slows the eye, and when a reader stops trusting a voice. It goes on to lines that borrow from other texts, and to the quarrel about the author’s intention. Then it turns to readers: do they agree when the poet’s name is hidden, what do they add where a story is silent, and does fiction change how they see others? Three texts that shaped these questions, by Shklovsky, by Wimsatt and Beardsley, and by Achebe, close the chapter. Where critics disagree, the page says who holds what and leaves the judgement to you.`,
  items: [
    {
      num: '1.1', kind: 'Method', name: 'Change one word and see what breaks',
      deps: [], see: ['ling-6.11'], tags: ['close reading', 'revision', 'William Blake'], credit: 'William Blake, 1794 (the poem); John Sampson, 1905 (the draft readings)',
      refs: ['Fry lect. 6 (transcript read in part)', 'J. Sampson (ed.), The Poetical Works of William Blake (Oxford, 1905), pp. 131–132 and 164', 'N. Webster, An American Dictionary of the English Language (1828), entries charter and chartered'],
      links: { 'Sampson’s Blake, 1905': SAMPSON, 'Fry, lecture 6': 'https://oyc.yale.edu/english/engl-300/lecture-6', 'Webster 1828, chartered': 'https://webstersdictionary1828.com/Dictionary/chartered' },
      statement: String.raw`**To find out what a word does in a poem, put another word in its place and list what changes.** The method has three steps:
(i) Swap one word, or one group of words, and leave all the rest as it is.
(ii) Say what is lost: a repetition, a rhyme, a picture, an accusation, or nothing.
(iii) Check the claim. A loss of repetition or rhyme can be counted. A loss of meaning needs an argument, for example from the poet’s other uses of the word.
The test shows what a word **does** here. It cannot prove **why** the poet chose it. In Blake’s “London” the rival words need not be invented: the notebook draft has “dirty” twice where the engraved poem has “charter’d”.`,
      idea: String.raw`We read a finished poem as if it could not be otherwise. A rival word breaks that habit. “Dirty street” is good English and fits the metre. So metre and sense alone do not explain “charter’d”.
Counting gives a first surprise. Both words stand twice, before “street” and before “Thames”. The repetition is there with either, so it cannot be what the change brought. What “charter’d” adds is a thought about law. Webster’s dictionary of 1828 has three senses: “hired or let, as a ship”, “invested with privileges by charter”, and “granted by charter; as chartered rights”. A street that is granted, a river that is let: the eye cannot see that.
Other changes can be counted. The verb “mark” answers the nouns “Marks of weakness, marks of woe”; the first draft had “see”. The draft’s sixth line ended in “child”, which does not rhyme with “hear”; the engraved line ends in “fear”. The hammering “every” was there from the start: eight times in the first readings, seven in the engraved poem.`,
      caption: String.raw`**Swap and count.** The page opens with “dirty”, the notebook word. Dots show words that stand more than once. Two lose their place and two are gained: count alone does not separate the two words. Try “crowded”, an invented rival. Then go to place 3 and choose “voice of every child”: a rhyme breaks. Press “all first readings” and compare lines 9 to 12, whose first letters no longer read H-E-A-R. Then press “all as engraved”. **Defend a word.** The ledger already holds one weak claim: that “dirty” loses a repetition. Go to place 1 and press “I lose an accusation” instead. The page stops counting and shows Blake’s other uses of the word. Work through the seven places and say each time which wording you keep.`,
      scope: String.raw`**The source.** All readings come from Sampson’s edition of 1905. The notebook itself was not seen. Sampson marks most first readings as deleted by Blake, but gives “dirty” without that word. So we do not say that Blake crossed it out there. On Sampson’s report the new word appears on the engraved plate.
**“All first readings” is our own reconstruction.** It joins the first wording of each line, 96 words against 94, and Blake may never have left the poem in that state. “Smites” and “hangs” belong to a later draft of the last stanza; here only the verb is exchanged.
**What the page counts.** Repeated words are counted by their stem, small words such as “the” are left out, and rhymes were sorted by hand. Rhythm, vowels and echoes of sense are not counted.
The letters H-E-A-R are a fact of the page. No source we read shows that Blake meant them. The dictionary is later than the poem, and Webster was American. But the sense “granted by charter” is older: Blake’s early play already has “the charter’d right of Englishmen”.
A poet’s other uses support a reading; they do not settle it. A king praises “the charter’d right” in one work, and “charter’d streams” are “cheating” in another.`,
      viz: changeViz,
    },
    {
      num: '1.2', kind: 'Concept', name: 'The speaker is not the author',
      deps: ['lit-1.1'], see: ['ling-6.10'], tags: ['persona', 'dramatic monologue', 'narrator'], credit: 'Robert Browning, 1842 (the poem); W. K. Wimsatt and M. C. Beardsley, 1946 (the rule for every lyric)',
      refs: [`PEPP: Persona${GUIDE}`, 'LHN: Narrator (U. Margolin)', 'W. K. Wimsatt and M. C. Beardsley, The Intentional Fallacy, Sewanee Review 54 (1946), section I', 'F. T. Baker (ed.), Browning’s Shorter Poems, text and notes', 'H. Corson, An Introduction to the Study of Robert Browning’s Poetry, 3rd ed., note', 'Journals of Dorothy Wordsworth, vol. 1, 15 April 1802', 'W. Knight (ed.), The Poetical Works of William Wordsworth, vol. 3'],
      links: { 'Browning’s Shorter Poems': `${GUT}16376`, 'Corson’s note': `${GUT}260`, 'Margolin, Narrator': `${LHN}44.html`, 'Wimsatt and Beardsley': WB, 'Dorothy Wordsworth’s journal': `${GUT}42856`, 'Wordsworth, ed. Knight': `${GUT}12383`, 'Tolstoy, tr. Dole': `${GUT}56797` },
      statement: String.raw`**The “I” of a poem or a story belongs first to its speaker. That speaker and author are one person is a separate claim, and needs evidence of its own.**
So a remark about a poem can be of three kinds:
(a) **the speaker says it**: a line can be quoted;
(b) **the poem shows it**: lines work against each other, or against what the speaker wants us to think;
(c) **the author thinks it**: this is a step outside the poem.
Wimsatt and Beardsley (1946) ask this for every lyric: attribute thoughts to the “dramatic speaker, and if to the author at all, only by an act of biographical inference”. The rule is for texts read as poems or fiction. It is not meant for a letter or a contract.`,
      idea: String.raw`In “My Last Duchess” one voice speaks all 56 lines: a Duke, showing a portrait of a dead wife to the envoy of the next bride’s family. The Duke claims to have no skill in speech, in the middle of a long and polished sentence. A reader sees what the Duke does not say. But who shows it?
Look at the verse. The Duke chats, and at 36 of the 56 line ends the voice runs on without a mark. Yet the lines rhyme in pairs from first to last. The Duke gives no sign of knowing that. Rhyme, line and the heading FERRARA are places where a maker can be noticed behind the voice.
That maker’s opinions are another matter. In 1889 Hiram Corson asked Browning whether the “commands” meant death. Browning said “Yes, I meant that the commands were that she should be put to death”, and after a pause: “Or he might have had her shut up in a convent.” Corson concluded that Browning may not have had a definite idea when writing.`,
      caption: String.raw`**Sort the cards.** Card 5 waits. Its line is chosen: press “the Duke says it”. Three cards are sorted already; tap 11 in the third box and try any line. None holds it. Take card 12, put it in the third box, and switch on the witness from outside: now something speaks to it, and still leaves it open. Tap a line to pin a card elsewhere. **Talk or verse?** Switch on “print it as talk”: the lines vanish and not a word is lost. Then mark the rhymes and see how many the voice runs over. Count commas as no stop, and the number rises from 36 to 51. **Four who say “I”.** Place each pair between “one person” and “two persons”. Then look outside the text. For the wanderer, a new sign speaks each way.`,
      scope: String.raw`**“The speaker is never the author” would be too strong.** Theorists disagree. The Living Handbook of Narratology reports positions from “every text has a narrator” to “only when the text marks one”, with the author pretending in between. How the “I” of a lyric fits in is listed there as an open topic. “Do not assume it” is the safe rule.
**The boxes** are a tool, and box (b) is itself a reading. The lines the page would cite are our choice. You may defend others.
**The witness.** Corson’s report was made 47 years after the poem was printed, and gives two answers. It does not settle line 45. It may also lead you to rethink a card in the second box.
**Counts.** They are ours, on Baker’s text. “My” in line 17 stands inside quoted speech, and “mine” in line 53 is left out. Another edition may punctuate differently.
**The four texts.** The signs are our selection, not a measure. Wordsworth’s poem says “lonely”; in the diary of 15 April 1802 the walkers are “we”. That a poem differs from a diary is not a fault in either. A diary can also be shaped for a reader.`,
      viz: speakerViz,
    },
    {
      num: '1.3', kind: 'Concept', name: 'Making strange: art slows the eye',
      deps: ['lit-1.1'], see: ['stat-7.13'], tags: ['defamiliarisation', 'Russian formalism', 'reading time'], credit: 'Viktor Shklovsky, 1917; David Miall and Don Kuiken, 1994 (measurements)',
      refs: ['Fry lect. 7 (transcript read in part)', 'V. Shklovsky, Arte como procedimento, tr. D. G. Molina, RUS (São Paulo, 2019), pp. 153–176', 'L. Tolstoy, Kholstomer, in The Invaders and Other Stories, tr. N. H. Dole (1887)', 'D. S. Miall and D. Kuiken, Foregrounding, defamiliarization, and affect, Poetics 22 (1994), 389–407', 'A. Berlina, Ostranenie: To Give Back the Sensation of Life, RUS 11, no. 16 (2020), 44–54'],
      links: { 'Shklovsky in Portuguese': 'https://revistas.usp.br/rus/pt_BR/article/download/153989/158076/383886', 'Tolstoy, tr. Dole': `${GUT}56797`, 'Miall and Kuiken 1994': 'https://sites.ualberta.ca/~dmiall/reading/foregrd.htm', 'Berlina 2020': 'https://journals.usp.br/rus/article/download/168820/163575/437272', 'Fry, lecture 7': 'https://oyc.yale.edu/english/engl-300/lecture-7' },
      statement: String.raw`**Shklovsky (1917): habit makes perception automatic, and art gives it back by making things strange.** By making form difficult, art lengthens perception.
The claim has two parts, and they need different tests:
- a **device in the text**: a familiar thing is described as if seen for the first time;
- an **effect on readers**: they slow down and notice more.
The first can be shown on the page. The second must be measured. If a passage of $s$ syllables takes $T$ milliseconds, compare
$$t=\frac{T}{s}$$
and not $T$. If each reader reads the same text twice, the order must be balanced. Otherwise, with a speed-up $p$ at the second reading and no effect of style, the text read second seems faster by the share $p$.`,
      idea: String.raw`In Tolstoy’s “Kholstomer” a horse wonders at the words “my horse”. They seem “as strange as to say, my earth, my atmosphere, my water”. Put “the equerry was my owner” in their place, and the sentence is short and clear. But the question has gone. The plain word “owner” takes for granted what the horse asks about. So strangeness here is no ornament: it carries an argument.
Does it slow readers? Miall and Kuiken cut three short stories into 77 to 86 segments and scored each one for unusual sound, grammar and meaning. In four studies segments with higher scores took longer per syllable: $r$ between 0.267 and 0.394. That is 7 to 16 per cent of the variance between segments. The link is real and loose.
The length of a segment mattered more. Long ones were read faster per syllable, $r$ from −0.526 to −0.583. A fair comparison of two styles needs texts of equal length.`,
      caption: String.raw`**Make it plain.** One sentence is plain already, in orange. Tap a row of the chart, swap it, and read what is left out. Press “all plain”: the horse’s 184 words shrink to 51, and “own” is everywhere. **Time the eye.** The invented readers feel no effect of style. Yet the strange text looks 15% faster, because it was read second. Choose “strange first”: now it looks slower. Choose “half and half”: the false effect goes. Set strangeness to 10%, and half and half finds it. Then choose “me” and time yourself. **Four studies.** Step through them, then hold place and length, then stress. The grey bars show how much more the length of a segment mattered.`,
      scope: String.raw`**What the horse does and does not avoid.** The horse also uses plain words such as “the property of a man” elsewhere in the passage. The device is not to ban a noun but to look at a custom from outside. The plain sentences are ours, and other ones would give other counts.
**Your own times** show one reader and a few sentences. In “four texts, once each” the sentences differ in difficulty; in “one text, twice” the second reading helps. Each pair has the same number of syllables, counted by hand.
**The studies are correlations.** Nobody exchanged the words. Harder grammar slows reading without being art. The figures concern segments, with times averaged over 30 to 60 readers. They say little about one reader. With stress held constant, $r$ falls to 0.309, 0.263, 0.193 and 0.198, and the last two are not marked as significant. Studies 2 and 3 use the same story.
**An objection.** Guy Cook, as Berlina reports, faults formalism for treating literature as deviation from a norm without saying which norm.
Shklovsky was read here in Molina’s Portuguese translation, not in Russian. Later attempts to repeat the studies could not be read and are not reported.`,
      viz: strangeViz,
    },
    {
      num: '1.4', kind: 'Concept', name: 'Irony: when do you stop believing the voice?',
      deps: ['lit-1.2', 'ling-6.7'], see: ['ling-6.9'], tags: ['irony', 'satire', 'unreliable narrator'], credit: 'Jonathan Swift, 1729; Wayne Booth, 1961 (unreliable narrator); Tamar Yacobi, 1981 (a reader’s hypothesis)',
      refs: [`PEPP: Irony${GUIDE}`, 'J. Swift, A Modest Proposal (1729)', 'LHN: Unreliability (D. Shen), which reports Booth, Phelan, Yacobi and Nünning', 'J. Kruger, N. Epley, J. Parker and Z. W. Ng, Egocentrism over e-mail, J. Pers. Soc. Psychol. 89 (2005), 925–936 (abstract only)'],
      links: { 'A Modest Proposal': `${GUT}1080`, 'Shen, Unreliability': `${LHN}66.html`, 'Kruger et al. 2005, abstract': 'https://pubmed.ncbi.nlm.nih.gov/16393025/' },
      statement: String.raw`**A text is read as ironic when the reader decides that its voice cannot be taken at its word.** Something must clash: with another part of the text, with known facts, or with what the reader holds to be right.
Booth (1961) calls a narrator “reliable when he speaks for or acts in accordance with the norms of the work”, and unreliable when not. A voice can fail in facts, in judgement, or in both.
**Who sets the norms is disputed.** For Booth’s school the work itself carries them. For Yacobi unreliability is a “reading-hypothesis”, by which a reader makes sense of a clash. On that view two readers can stop at different places, and neither need have misread.`,
      idea: String.raw`Swift’s pamphlet proposes that poor Irish children be sold as food. The voice is polite, well informed and careful with numbers. The shock comes after 815 of 3,386 words, just under a quarter of the way in. By then the voice has used the words of a cattle market: a child “dropt from its dam”, wives who are “breeders”.
Strike out such words and the pamphlet looks more sober. But the proposal remains, and with it the strongest clue. That clue is not in the text at all: it is the reader’s conviction that children are not food. So no single phrase is needed for the irony, as long as the reader brings that norm.
Good sums do not help the voice. From 200,000 couples it subtracts 30,000 who can pay, and 50,000 for miscarriages and children who die within the year. It gets 120,000 children, keeps 20,000 and sells 100,000. All of this is right. **A voice can be exact about numbers and monstrous about people.**`,
      caption: String.raw`**Read and set your trust.** Move the slider, press “set it and read on”, and go through fifteen places. At the end the page shows your biggest fall. There is no right curve. **Strike out the clues.** Three invented readers go through the text. Strike out the menu sentence: the first reader stops later, at the price of a carcass. Strike out everything: the first reader still stops there, while the second goes on until 3,217 of 3,386 words are read. The third checks only the subtractions and the money, and never stops; the one slip, in the ratio of boys to girls, is not among them. Tap a place to read it. **Check the sums.** Raise the price of a child to 15 shillings: the sale brings £75,000, but the saving of £50,000 does not move. The two sums were equal by chance. Go back to the pamphlet’s numbers and look for the one that does not agree.`,
      scope: String.raw`**What the readers show.** The three readers are rules we made up. How many people were ever deceived by the pamphlet is not known to us. That most readers would refuse it even with all the odd words gone is our guess.
**Is there one speaker?** In paragraph 12 landlords “have already devoured most of the parents”. Paragraph 29 rejects ten serious remedies, from taxing absentees to “at least one degree of mercy”. Many hear another voice there, closer to Swift. Booth’s school and Yacobi’s would explain this differently, and Nünning later tried to join the two approaches.
**A transfer.** Booth’s term was made for narrators of fiction. Using it for a pamphlet is our step.
**The slip.** A quarter boys gives one boy to three girls, while the text says one male will serve four females. Nobody we read calls this a planned clue.
**Money.** The £50,000 is the yearly upkeep saved, not the price paid. At 20 shillings to the pound both come to the same figure only because both count ten shillings a head.
**Tone.** In five experiments people overestimated how well their tone came across by e-mail (Kruger and others 2005). That concerns e-mail, not Swift.`,
      viz: ironyViz,
    },
  ],
};
