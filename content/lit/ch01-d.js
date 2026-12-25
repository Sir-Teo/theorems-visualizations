// Literature and Storytelling, chapter 1, part d: 1.11–1.13. Views in ch01d.viz.js, models in ch01d.model.shared.js, texts and codings in ch01d.data.shared.js.
import { deviceViz, evidenceViz, imageViz } from './ch01d.viz.js';

const SHK = 'https://discours.philol.msu.ru/wp-content/uploads/2018/09/%D0%92%D0%B8%D0%BA%D1%82%D0%BE%D1%80-%D0%A8%D0%BA%D0%BB%D0%BE%D0%B2%D1%81%D0%BA%D0%B8%D0%B8%CC%86.-%D0%98%D1%81%D0%BA%D1%83%D1%81%D1%81%D1%82%D0%B2%D0%BE-%D0%BA%D0%B0%D0%BA-%D0%BF%D1%80%D0%B8%D0%B5%D0%BC.pdf';
const MOLINA = 'https://revistas.usp.br/rus/pt_BR/article/download/153989/158076/383886', BERLINA = 'https://journals.usp.br/rus/article/download/168820/163575/437272', TOLSTOY53 = 'https://www.tolstoy.ru/upload/iblock/48a/48a848d488fdae07d6af0acf3bbc0124.pdf', DIARY = 'https://www.marxists.org/archive/tolstoy/1917/journal/1897.html';
const PG = (n) => `https://www.gutenberg.org/ebooks/${n}`, WB = 'https://pages.mtu.edu/~rlstrick/rsvtxt/wimsatt.htm', SEP = 'https://plato.stanford.edu/entries/beardsley-aesthetics/', FRY = 'https://oyc.yale.edu/english/engl-300/lecture-4', JOHNSON = 'https://archive.org/details/dictionaryofengl01johnuoft', SAMPSON = 'https://archive.org/stream/cu31924013436013/cu31924013436013_djvu.txt';
const ACHEBE = 'https://msuweb.montclair.edu/~furrg/pursuits/xachebehod.html', WPA = 'https://en.wikipedia.org/wiki/An_Image_of_Africa', WPH = 'https://en.wikipedia.org/wiki/Heart_of_Darkness';

export default {
  collection: 'lit', chapter: 1,
  items: [
    {
      num: '1.11', kind: 'Paper', name: 'Art as Device (Искусство как прием)',
      paper: { authors: 'Viktor Shklovsky', year: 1917, title: 'Искусство как прием (Art as Device)', venue: 'Сборники по теории поэтического языка II, Petrograd', url: SHK },
      introduces: ['lit-1.3'],
      deps: [], see: [], tags: ['defamiliarisation', 'ostranenie', 'Russian formalism', 'Tolstoy'], credit: 'Viktor Shklovsky, 1917',
      refs: ['Shklovsky 1917, read in the Portuguese translation by D. G. Molina, RUS (São Paulo) 2019, pp. 153–176, which follows the text of 1925; the Russian text and the English translations were not read', 'Berlina 2020, RUS (São Paulo) 11 (16), 44–54', 'Tolstoy, War and Peace, tr. L. and A. Maude; Kholstomer, tr. N. H. Dole, 1887', 'Tolstoy, Полное собрание сочинений, vol. 53, pp. 141–142 (diary, 1 March 1897)'],
      links: { 'Portuguese translation': MOLINA, 'Berlina on the word': BERLINA, 'diary, academic edition': TOLSTOY53, 'diary in English, 1917': DIARY, 'War and Peace': PG(2600), 'Kholstomer': PG(56797), 'Derzhavin’s ode': 'https://rvb.ru/18vek/derzhavin/01text/021.htm', 'Onegin, chapter 2': 'https://ilibrary.ru/text/436/p.3/index.html' },
      statement: String.raw`What we do every day we stop noticing. Shklovsky’s essay claims that art exists to give back the sensation of life: to make us *see* a thing, not just recognise it. Its means are **making strange** (*ostranenie*) and a **difficult form**, which slow perception down.

The model is Tolstoy, who does not call a thing by its name but describes it as if it were seen for the first time. A riddle works in the same way.

This is aimed at two opponents. One says that art is thinking in images. The other says that good style always saves the reader effort. That may hold for prose, says the essay, but poetic speech is braked and crooked speech.

And a device wears out: a breach of the rules that has itself become a rule loses its force.`,
      idea: String.raw`The argument starts from habit. An action done often becomes automatic, and so do words: we take them as signs and pass on. Shklovsky quotes Tolstoy’s diary. Tolstoy was dusting a room and could not remember whether the sofa had been done. If many people’s whole lives pass unconsciously, Tolstoy goes on, “then that life is as if it had never existed”. The step from there to art is Shklovsky’s.

**Withholding is a dose.** Give the name, and the reader recognises at once. Give almost nothing, and nobody knows what is meant. Between the two lies the riddle: enough to find the thing, but only by looking at it. The essay calls making strange the basis and only sense of all riddles.

**Strange is not the same as ornate.** The essay reports that Pushkin’s plain words seemed difficult to readers who had learnt from Derzhavin that poetry is written in a high style. What counts as strange depends on what one is used to.`,
      caption: String.raw`**Build a riddle:** start with one thing seen, and watch which of twelve actions still fit. Then say what it is for, or when people do it, which often gives the game away. Now take both back and add the other things seen: that way too the field narrows, but only by looking. Last, call it by its name. **What does Tolstoy withhold?** Go through seven passages. Mark whether the name, the purpose or the custom behind the thing is missing, put the usual words in, and compare with our marks. In two passages we mark nothing. **Strange for whom?** Take a reader who knows 30 poems in the high style and 2 plain ones. Now add plain poems until the curves cross. The verses stay the same; what is strange about them changes sides.`,
      scope: String.raw`**What is ours.** The riddles, the list of actions and the judgement of which line fits which action are invented by us. So are the usual words put in for Tolstoy’s, and our marks; other readers will differ.

**The third view is a model, not the essay’s.** The reader expects the next poem from what came before: after $h$ poems in the high style and $p$ plain ones the chance of a plain one is $\frac{p+1}{h+p+2}$, and the surprise is $-\log_2$ of that chance. The numbers of poems are examples; nobody counted what Pushkin’s first readers knew. Surprise at a style is only a part of what the essay means.

**A claim, not a test.** The essay asserts that art slows perception. It gives examples and measures nothing.

**The word.** *Ostranenie* is a coinage; Alexandra Berlina points out that it lacks an n that Russian spelling would ask for. It is not oddness for its own sake, nor a tool only for things Tolstoy disliked. It is also not Brecht’s *Verfremdung*, which holds feeling back to make room for critical thought. Berlina adds that Romantic writers had related ideas earlier.

**Texts.** Tolstoy is quoted in translation, so the choice of English words is the translators’. In the Kholstomer passage on property the horse gives the usual name itself. The Russian verses are by Derzhavin and by Pushkin (*Eugene Onegin* II, 24); the English lines are our literal versions. The diary entry is often dated 29 February 1897, a day that did not exist; the academic edition gives 1 March.`,
      viz: deviceViz,
    },
    {
      num: '1.12', kind: 'Paper', name: 'The Intentional Fallacy',
      paper: { authors: 'W. K. Wimsatt Jr. and M. C. Beardsley', year: 1946, title: 'The Intentional Fallacy', venue: 'The Sewanee Review 54 (3): 468–488', url: 'https://www.jstor.org/stable/27537676' },
      introduces: ['lit-1.6'],
      deps: [], see: [], tags: ['intention', 'evidence', 'New Criticism', 'interpretation'], credit: 'W. K. Wimsatt Jr. and Monroe C. Beardsley, 1946',
      refs: ['Wimsatt & Beardsley 1946, read in a course copy with scanning errors; the print in the Sewanee Review was not read', 'Wreen, Beardsley’s Aesthetics, Stanford Encyclopedia of Philosophy, section 9', 'Fry, Theory of Literature, lecture 4 (for E. D. Hirsch, whose book of 1967 was not read)', 'Blake, Poetical Works, ed. J. Sampson, 1905', 'Wordsworth, Poetical Works, ed. W. Knight, vol. 3', 'Johnson, A Dictionary of the English Language, 6th ed., vol. 1, 1785', 'Donne, Poems, ed. H. J. C. Grierson, 1912'],
      links: { 'the essay, course copy': WB, 'Beardsley’s aesthetics': SEP, 'lecture on the debate': FRY, 'Blake, 1905': SAMPSON, 'Wordsworth': PG(12383), 'Dorothy Wordsworth’s journals': PG(42856), 'Johnson’s Dictionary': JOHNSON, 'Donne, 1912': PG(48688) },
      statement: String.raw`The essay holds that “the design or intention of the author is neither available nor desirable as a standard for judging the success of a work of literary art”. A poem belongs to the public.

For the question of what a poem **means** it sorts evidence into three kinds:
1. **internal**, which is also public: the words of the poem, the language, grammars, dictionaries;
2. **external**, private: what journals, letters or reported talk reveal about how or why the poem was made;
3. **in between**: evidence about the author’s character, or private and half-private meanings that a word or topic had for the author or a small circle.

The authors admit that the kinds “shade into one another”. They do not say that writers have no intentions, nor that biography is useless.`,
      idea: String.raw`**The odd use of the word internal.** One expects it to mean what stands on the page. The essay means what is open to everybody. So a dictionary is internal, and the poet’s own letter is external.

**Why not ask the author?** If the poem does what was meant, the poem shows it. If it does not, the author’s word cannot mend it. A practical message succeeds only if we guess the intention rightly; a poem, in this view, is more like a pudding or a machine: we ask whether it works.

**Two questions.** Is the poem good? And what does it mean? The famous sentence is about the first. The three kinds of evidence are about the second.

**Their example** is Donne: “Moving of th’earth brings harmes and feares”. One critic heard the new astronomy in it, the earth moving round the sun. The authors reply from the words: that movement is smooth, never over, and cannot do such harm. An earthquake can. That Donne knew the new astronomy does not change what the words will bear.`,
      caption: String.raw`**Sort the evidence:** go through twelve pieces on Blake’s “London” and Wordsworth’s daffodils. For each, choose the phrase of the essay that you would defend its place with, then read our note. Some pieces resist. **Which claims fall?** Use our places or your own, and shut out one kind of evidence after another. Claims about the making of a poem need the private kind. Go back to our places and let every kind in again. Then stop accepting the step from “as meant” to “good”: the claim about worth falls, though its evidence is all there. **Their own example:** decide for each group of words whether it can be said of an earthquake, of the earth’s path round the sun, or of both. Then add what is known about Donne.`,
      scope: String.raw`**Places are judgements.** The essay sorts none of our twelve pieces; the places, notes and claims are ours. Three pieces we could not place. The draft of “London” is Blake’s, and yet not the poem. A printed footnote looks like a report of intention, yet the essay asks that notes be judged as parts of the text. And the essay does not say whether later senses of a word count. In the second view a claim stands as long as one of its pieces is admitted; that is our rule, and real arguments weigh more finely.

**The dispute goes on.** E. D. Hirsch, a student of Wimsatt, argued in 1967 that the author’s meaning is the only firm norm for a reading. According to the Stanford Encyclopedia there is a great deal of dissent about interpretation, and a weak step is the idea that works leave their makers behind like ordinary things. We take no side. Lesson 1.6 weighs the question itself.

**Reading Donne.** For “Moving of th’earth” we mark both, since the phrase alone allows both. The essay grants the astronomy at most an overtone, “though to say even this runs against the words”. The word *trepidation* here means a trembling that older astronomy gave to the heavenly spheres. Donne’s poem is “A Valediction: forbidding mourning”, lines 9–12.

**Sources.** “Charter’d streams” and “dirty” come from Blake’s notebook as printed by Sampson. The long s of Johnson’s Dictionary is modernised. The remark that the best two lines are by Mary Wordsworth is a late dictated note.`,
      viz: evidenceViz,
    },
    {
      num: '1.13', kind: 'Paper', name: 'An Image of Africa',
      paper: { authors: 'Chinua Achebe', year: 1977, title: 'An Image of Africa', venue: 'The Massachusetts Review 18 (4): 782–794 (lecture of 1975; reprinted 57 (1), 2016: 14–27)', doi: '10.1353/mar.2016.0003' },
      deps: ['lit-1.2', 'lit-1.7'], see: [], tags: ['Conrad', 'voice', 'narrator', 'racism', 'postcolonial criticism'], credit: 'Chinua Achebe, lecture of 1975, printed 1977',
      refs: ['Achebe, An Image of Africa, read in a web copy of the later, amended version; the print of 1977 was not read', 'Conrad, Heart of Darkness, 1899 (Project Gutenberg 219)', 'Replies by Watts, Said, Firchow and Phillips: known only through the encyclopedia pages linked here'],
      links: { 'the essay, later version': ACHEBE, 'Heart of Darkness': PG(219), 'the essay and its replies': WPA, 'the novel and its critics': WPH },
      statement: String.raw`Achebe reads Joseph Conrad’s *Heart of Darkness* (1899) by asking who may speak in it. Africa appears as “setting and backdrop which eliminates the African as human factor”, and the book does not “confer language” on Africans, two moments apart.

The usual defence is that these are the views of the narrator, Marlow. Achebe replies that the book hints at no “alternative frame of reference”, and that Marlow enjoys “Conrad’s complete confidence”.

Can a novel that takes away the humanity of a part of mankind be called a great work of art? “My answer is: No, it cannot.” Achebe also grants that Conrad “saw and condemned the evil of imperial exploitation”.

By our count, Marlow’s story quotes **4,260 words** of single speakers. Africans have **14** of them.`,
      idea: String.raw`**Counting helps, if one says what is counted.** Hardly anyone in the book has a name: of the Europeans who speak in Marlow’s story only Kurtz has one, besides Marlow. A count of names alone would therefore prove little. The count of words is another matter: two African speakers have 10 and 4 words, while an unnamed Russian has 1,303. Achebe does not count these two moments in the book’s favour: they are among Conrad’s “best assaults”. The crew speak only to ask for human flesh.

**Not quoted does not mean silent.** The book is full of African voices: people shout, sing, talk for an hour, answer in chorus. Marlow tells us how it sounded and not what was said. That is Achebe’s point about language.

**Three people stand behind each sentence:** Marlow tells the story on a boat, an unnamed listener passes it on, and Conrad wrote both. How far a sentence may be carried back is the heart of the dispute. A count cannot settle it.`,
      caption: String.raw`**Count the voices:** compare every voice, then only those without a name, then only small parts. The gap in words changes; ask which comparison is fair. Below, go through ten places where Africans are heard and no words are given. **Eight people:** read each passage and answer three questions. The table fills with your answers, not with ours, until you ask for them. **Whose view is it?** Choose a passage and make the quotation longer: see when each side finds its words. Then take the sentence as Marlow’s view, the listener’s, Conrad’s. The last step is where the critics part.`,
      scope: String.raw`**Our count.** One reader counted words inside inner quotation marks that somebody is said to have spoken aloud, in the text of Project Gutenberg. Written words, thoughts and repeats are left out (244 words). So are 94 words from voices that cannot be told apart, such as a group of pilgrims. The frame story on the Thames is not counted. Marlow’s share is only what is quoted from Marlow as a person in the story; the telling itself is Marlow’s too. Speakers are grouped by where they are met.

**Eight people** were chosen by us, four African and four European, and are no sample. “Inner life told” is a loose question, and we answered three times that it can be read both ways. The uses that we give to a defender in the third view are our readings, not quotations from critics.

**The language of the book.** The passages contain insults to Africans, printed as they stand in 1899 and only where the argument is about them.

**Which version?** We read the later version, where Conrad is called a “thoroughgoing racist”. The print of 1977 is reported to be harsher.

**Replies**, known to us at second hand. Cedric Watts (1983) sees part of the book’s greatness in its criticism of racial prejudice. Edward Said held that Conrad, as a creature of the time, could not grant Africans their freedom, in spite of a severe critique of imperialism. Peter Firchow (2000) finds racism only in a weak sense. Caryl Phillips wrote in 2003 that “Achebe is right”, and that for the African reader the price of Conrad’s eloquence is the return of racist notions. Other critics object that Achebe does not tell Marlow from Conrad. Achebe later said of the essay that it asked to stand beside other readings.`,
      viz: imageViz,
    },
  ],
};
