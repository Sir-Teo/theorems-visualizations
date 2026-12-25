// LIT chapter 1, part b: 1.5–1.8 (allusion, intention, four questions to a scene, poems without names). Views: ch01b.viz.js. Models: ch01b.model.shared.js. Texts and tables: ch01b.data.shared.js.
import { allusionViz, intentionViz, questionsViz, namelessViz } from './ch01b.viz.js';

const G = 'https://www.gutenberg.org/ebooks/';

export default {
  collection: 'lit', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Concept', name: 'Allusion: a line that opens another text',
      deps: ['lit-1.1'], see: [], tags: ['allusion', 'source', 'quotation'], credit: 'Lines by T. S. Eliot, 1922; on notes and sources: Wimsatt & Beardsley, 1946',
      refs: ['PEPP: Allusion (syllabus guide; not read for this page)', 'Eliot, The Waste Land (1922), ll. 48, 63, 77, 432 and the notes to ll. 63, 77 and 401', 'Wimsatt & Beardsley 1946, The Intentional Fallacy, section V (read in a course copy)', 'Upanishads, tr. Max Müller, Sacred Books of the East 15 (1884), pp. 189–190'],
      links: { eliot: `${G}1321`, dante: `${G}1012`, danteEnglish: `${G}1001`, antony: `${G}1534`, tempest: `${G}23042`, upanishad: 'https://archive.org/stream/upanishads02ml/upanishads02ml_djvu.txt', essay: 'https://pages.mtu.edu/~rlstrick/rsvtxt/wimsatt.htm', longfellow: `${G}1365`, donne: `${G}48688`, rossetti: `${G}16950` },
      statement: String.raw`An **allusion** is a place in a text that calls up another text, so that a reader who knows the other one can read both together.
Shared words are a clue to it. Give each word $w$ that two lines share a count that grows when the word is rare. In a shelf of $N$ lines, of which $n_w$ hold the word, take
$$S=\sum_{w\ \text{shared}}\Big[(1-z)+z\log_{10}\frac{N}{n_w}\Big].$$
Here $z$ runs from 0 (all words equal) to 1 (only rarity counts).
**Shared words are neither enough nor needed.** Two lines can share most of their words by accident. And a line can take its sense from a source in another language without sharing one word.`,
      idea: String.raw`Common words meet everywhere. “I”, “had” and “so” stand in more than a thousand lines each, “undone” in 24 of the 79,252 on our shelf. So one rare word can say more than two common ones: at full weight “undone” counts 3.5, “had” and “so” together 3.3. This is why rarity helps a search.
But a search finds only likeness. To call a likeness an allusion, one asks further questions. Could the writer know the other text? Do several details agree, not only one word? Does the line say more, or something else, when both are read together? A note by the poet is evidence as well, but not an oracle: Eliot’s note places the thunder at Upanishad “5, 1”, and it stands at 5.2.
Closeness is not the measure either. One of Eliot’s lines takes Ariel’s words unchanged; another puts a chair where Shakespeare has a barge. Both allude.`,
      caption: String.raw`**Search by shared words:** start with line 63 and all words equal. How many pages tie? Raise the weight of rare words until one page leads, then show the source. Now take the English Dante off the shelf: the source is gone, and an accident leads. Go to line 77 and choose page 2. It shares even the word “chair”, which Shakespeare’s line lacks. **Open the source:** close it first and ask what the line does alone. Open it, follow the threads, and say what the source adds or takes away. Do this for all four lines, then compare your answers with the words kept.`,
      scope: String.raw`**The shelf is ours and small:** six files of Project Gutenberg, 79,252 lines of 4 to 14 words, with some editors’ notes among them. It holds *Antony and Cleopatra*, *The Tempest*, Longfellow’s *Inferno* and collected poems, the first volume of Donne’s poems (1912, old spelling, with poems by others) and a volume of Christina Rossetti. A larger shelf would hold more accidents. Forms such as “chair” and “chairs” count as different words, and equal scores are put in order by rarity.
“Accident” means that no source read for this page connects the two lines. It is not a proof. Eliot could have read Longfellow; that a writer had access is not enough either. We do not know that Eliot used Longfellow’s Dante: the note quotes the Italian, in wording slightly different from the edition used here.
**Does a poem need readers who know its sources?** This is disputed. Wimsatt and Beardsley call F. O. Matthiessen’s view sound, that Eliot’s allusions work even for readers who do not know them, through suggestive power. They then doubt whether the notes really belong to the poem. So “it adds nothing” is a fair answer in the second view.
The next line of Eliot’s poem brings in another crowd, from *Inferno* IV. Only single lines of *The Waste Land* are quoted, because the poem is protected in Europe to the end of 2035. The Devanagari is our transliteration.`,
      viz: allusionViz,
    },
    {
      num: '1.6', kind: 'Hypothesis', name: 'Does the author’s intention decide? (contested)',
      deps: ['lit-1.2'], see: ['lit-1.5'], tags: ['intention', 'evidence', 'interpretation'], credit: 'Wimsatt & Beardsley, 1946, against; E. D. Hirsch, 1967, for',
      refs: ['Fry, Introduction to Theory of Literature, lect. 5 (syllabus guide); lect. 4 (read)', 'Wreen, Beardsley’s Aesthetics, Stanford Encyclopedia of Philosophy, section 9', 'Knight (ed.), The Poetical Works of William Wordsworth, vol. 3 (1896): the poem, its variants and the notes', 'Coleridge, Biographia Literaria (1817), ch. 22', 'Hirsch, Validity in Interpretation, 1967 (not read; known from the Stanford article)'],
      links: { poem: `${G}12383`, journal: `${G}42856`, coleridge: `${G}6081`, positions: 'https://plato.stanford.edu/entries/beardsley-aesthetics/', lecture: 'https://oyc.yale.edu/english/engl-300/lecture-4' },
      statement: String.raw`**The question.** Suppose we learn that the poet meant $p$ by a word. Does the word then mean $p$ in the poem? Three answers are defended:
- **It decides.** For E. D. Hirsch the meaning is what the writer meant.
- **It is no evidence.** For Monroe Beardsley it gives no direct support at all.
- **It has some weight,** but never the last word.
You can test which rule your own readings follow. For drawer $i$ say how clearly it shows what the poet meant, $e_i$, and how far your reading moved, $m_i$, both from 0 to 10. The one weight that fits best is
$$w=\frac{\sum_i e_i\,m_i}{\sum_i e_i^2}.$$
$w=1$ is like the first answer, $w=0$ like the second. If some points lie far from the line, **no single rule** describes what you did.`,
      idea: String.raw`Three questions are easily mixed. How was the poem made? What does it mean? Does it succeed? Each drawer speaks about one of them. The journal says a lot about the making: the laughing, dancing flowers are in Dorothy Wordsworth’s prose two years before the poem, and there were two walkers, not one. Whether this changes the word “lonely” in the poem is the disputed step.
The author’s word is not one voice either. The poet changed the poem in 1815, called it “an elementary feeling” but printed it among the “Poems of the Imagination”, and later gave the two best lines to Mary Wordsworth. On success, poet and friend disagreed: Wordsworth thought two lines could annihilate nine tenths of the reviews, and Coleridge found the same two lines too great for daffodils.
A reader’s number says nothing about which answer is right. It shows what the reader is committed to.`,
      caption: String.raw`**The poem through the years:** move the year from 1802 to 1845. Watch the dancers change their lines, a stanza arrive and line 15 change and change back. “Lonely” never moves. What does the poet’s intention mean when there are several dates? **Open the drawers:** look at the three invented readers first, and find the drawer that spoils the single rule. Then choose “mine”, open the six drawers in any order, and set both sliders for each. If you like, start a second round in another order and see whether your weight stays.`,
      scope: String.raw`**The page takes no side.** By the count of Michael Wreen in the *Stanford Encyclopedia* the middle answer is probably the most common among philosophers; Wreen adds that this does not settle it. Others leave the scale altogether: for Hans-Georg Gadamer understanding is a conversation with the text about what is true.
The weight $w$ is our device, not a measure used by any of these authors. It joins six kinds of evidence in one number, and six answers on scales that everyone uses a little differently make a rough one. We call a miss large above 1.5 points; that limit is ours. The order in which you open the drawers can change your answers, which is why the page records it.
The essay of 1946 speaks first about success: whether a work should be judged by what the author wanted. We use the word “drawer” for things outside the poem. The version of 1807 is a borderline case, since it is a public text by the poet.
Dates and quotations follow William Knight’s edition. “Composed 1804” is Knight’s date. The letter carries only “Nov. 4”, and the late note no year there. That the two best lines are those on the “inward eye” is Knight’s reading, helped by the letter. A remark made years later is weaker evidence for what was meant in 1804.`,
      viz: intentionViz,
    },
    {
      num: '1.7', kind: 'Method', name: 'One text, four questions',
      deps: ['lit-1.2'], see: ['lit-1.6'], tags: ['method', 'Shakespeare', 'textual evidence'], credit: 'Scene by Shakespeare, printed 1623; the disputed speech moved by Lewis Theobald in the 18th century, after Dryden',
      refs: ['Shakespeare, The Tempest I.2, ll. 308–371, ed. Clark, Glover & Wright (Cambridge, 1863), with their note to l. 351', 'The Tempest, First Folio (1623), transcription of the Internet Shakespeare Editions', 'Fry, Introduction to Theory of Literature, lectures 18–23 (syllabus guide; 18 and 20–22 read in part)', 'The Tempest, Folger text through DraCor (word counts only)'],
      links: { play: `${G}23042`, folio: 'https://internetshakespeare.uvic.ca/doc/Tmp_F1/scene/1.2/index.html', theobald: 'https://shakespeare-navigators.ewu.edu/tempest/Tempest_Note_Act_1_Scene_2_line_351.html', counts: 'https://dracor.org/api/v1/corpora/shake/plays/the-tempest/tei', course: 'https://oyc.yale.edu/english/engl-300/lecture-18' },
      statement: String.raw`**The method.** Put different questions to the same lines, and for each question mark the lines that hold evidence for it. Then compare the marks.
Here the text is a quarrel in *The Tempest*, Act I, scene 2: Prospero and Miranda call on Caliban, who says the island was taken from him. The questions are: How is it made? Who owns the island? Who is a woman here? Who works?
Three things follow.
(a) A question does not invent its evidence: each mark points to words on the page.
(b) The questions see different lines. A line that one of them passes over can be central to another.
(c) **The marks depend on the edition.** Give one speech to another speaker, and the answer to a question can change without a word being altered.`,
      idea: String.raw`A question works like a filter. “Who works?” stops at fire, wood and fuel; “Who owns the island?” walks past them to “mine” and “king”. Neither is a mistake, and neither is the whole scene.
Evidence found by one question can press on another. Prospero says of Caliban, “We cannot miss him”, that is, we cannot do without him. So the claim to rule and the need for work stand a few lines apart. Caliban says that Prospero taught him the names of the lights in the sky; in the Folio Miranda says that she taught him to speak. Then the teaching, too, is somebody’s work, and it matters whose.
The Folio of 1623 gives the speech “Abhorred slave” to Miranda. Lewis Theobald gave it to Prospero, after Dryden, and the Cambridge edition of 1863 followed. The reason: a child of three could hardly have been Caliban’s teacher. Others can ask whether Miranda speaks for the household.`,
      caption: String.raw`**One question:** choose a question and read what it marks. The word lists are crude on purpose. In line 356 Caliban’s “own meaning” is marked under ownership: unmark it if you do not agree, and mark lines that the list misses. **All four at once:** go back to the Folio text and to line 351, and look for a line that every question needs. Then switch to 1863. **Who speaks?** Change the text again. How much of Miranda’s part in this passage hangs on one speech?`,
      scope: String.raw`**The first marks come from our rules.** “How is it made?” marks only one feature, a line of verse shared by two voices. The other three use short word lists, and “who is a woman here?” also marks every line that Miranda speaks. The lists find “work” where it is the spirits who work (l. 327) and miss whatever is said without the listed words. That is why you can change them. With other rules other lines would be shared or left over, so the line needed by all four is a result of our rules together with the Folio.
The four questions stand for families of reading, on form, empire, gender and labour, each with disputes of its own. They are not four opinions to choose from. Paul Fry’s lectures do not apply them to this play; that use is ours. Whether the scene shows a claim to land, a threat to a young woman or both is part of what the readings argue about.
The words shown follow the Cambridge text of 1863 for both settings; only the speaker changes. The spelling of 1623 differs, as in “Abhorred Slaue”. Stage directions are left out. Counts for the passage are ours. Counts for the whole scene, 4,110 words, come from the Folger text, which follows the Folio; there the disputed speech has 96 words, here 94, because editions divide words differently.`,
      viz: questionsViz,
    },
    {
      num: '1.8', kind: 'Method', name: 'Poems without names: do readers agree?',
      deps: ['lit-1.1', 'epi-2.9'], see: ['lit-1.7'], tags: ['practical criticism', 'agreement', 'kappa'], credit: 'I. A. Richards, 1929; effect of a name: Bar-Hillel, Maharshak, Moshinsky & Nofech, 2012',
      refs: ['Richards, Practical Criticism (1929), pp. 3–6, Appendices B (p. 365) and C', 'Bar-Hillel, Maharshak, Moshinsky & Nofech 2012, A rose by any other name, Judgment and Decision Making 7, 149–164', 'Fry, Introduction to Theory of Literature, lect. 6 (syllabus guide)'],
      links: { richards: 'https://archive.org/details/in.ernet.dli.2015.179256', name: 'https://www.cambridge.org/core/product/646D1E15BC884D702148FDBBFB65325E/core-reader', rossetti: `${G}16950`, donne: `${G}48688`, hopkins: `${G}22403`, longfellow: `${G}1365` },
      statement: String.raw`I. A. Richards gave students printed poems without authors and sorted their written comments into favourable, unfavourable and undecided. To see whether readers agree, compare them with chance. If shares $p_1,p_2,p_3$ of the readers give the three verdicts, two readers taken at random agree with probability
$$P=p_1^2+p_2^2+p_3^2 .$$
Let $\bar P$ be its mean over the poems and $P_e$ the same sum for the pooled shares. Then
$$\kappa=\frac{\bar P-P_e}{1-P_e}$$
is the agreement beyond chance (epi-2.9).
**A model class.** Let each poem have one shared verdict, drawn from the pooled shares. A reader gives it with probability $s$ and otherwise draws a verdict from the same shares. For many readers and poems
$$\kappa=s^2 .$$`,
      idea: String.raw`Two readers of the model class agree for sure when both follow the shared verdict, which has probability $s^2$. In all other cases their verdicts are like two independent draws and agree with probability $P_e$. So $\bar P=s^2+(1-s^2)P_e$, and kappa takes the chance part away.
Plain agreement can mislead. If 92% of all verdicts are “against”, two readers agree in 85% of cases without any shared taste.
In Richards’s table two readers agree in 43.8% of cases, against 38.4% by chance: kappa is 0.087. Take out poem XIII, which 92% rejected, and it falls to 0.045. Leave out any other poem and it stays between 0.083 and 0.093. So half of the small agreement comes from one poem.
What a *name* does is another question, and Richards did not test it. Maya Bar-Hillel and colleagues did: the same poems got a mean of 76 out of 100 under a famous name and 70 under an invented one.`,
      caption: String.raw`**Judge four poems:** read each opening and give a verdict before you ask for the names. Then compare with the 1920s, and leave out poem XIII. **An invented class:** set shared taste to 0 and “how many dislike” to 92%. Agreement is high; kappa is not. Bring the dislike back to 46%, raise the shared taste and check the law. Then take 3 readers and call other classes. **Add a name:** guess first, then show the answer. With 12 readers in each group, ask other readers a few times: how often does the famous name fail to lead? Then take 140.`,
      scope: String.raw`**Richards called the percentages “rough estimates only”** and gave no number of answers for each poem, so kappa here is our calculation, counts every poem alike and has no error margin. Most readers were undergraduates reading English at Cambridge, and about 60% handed in answers. The table shows liking, not understanding. Richards had also changed a line of poem IV, and poem II was printed with a word missing. You see only the openings, in the spelling of the editions named; the students had the whole poem and a week.
**The invented class** is a model: real readers do not simply follow or draw lots. The shaded band comes from 90 simulated classes at each of 12 values of the shared taste.
**The name.** In the study of 2012, 281 students fluent in Hebrew rated poems from 0 to 100, with different readers for each condition. A reader who judges the same poem before and after the name mixes the effect of the name with a second reading and with the wish to be consistent. That is why your own change of mind here would not be a test. The dots are simulated from the printed means and spreads (70 ± 15 and 76 ± 12), taken as the spread between readers. The single poem got 54 and 63, and 52 and 62 in a repetition. Readers without the name, who had given 47 themselves, guessed 80 for informed readers. In another group of 245, shown a real and a fake poem side by side, 54% picked the real one, where chance is 50%; their mean confidence was 67%.`,
      viz: namelessViz,
    },
  ],
};
