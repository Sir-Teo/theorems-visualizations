// Film, Theatre and Dance, chapter 1: 1.1 to 1.4. Views in ch01.viz.js; tables, models and the quoted notices in ch01a.model.shared.js.
import { criticViz, liveViz, performanceViz, recordsViz } from './ch01.viz.js';

const GUIDE = ' (syllabus guide; not read for this page)', TW = 'https://oerrepository.ntt.edu.vn/bitstreams/c672fde5-08ec-44dc-998b-3071b35c27af/download', LIBRE = 'https://human.libretexts.org/Bookshelves/Theater_Film_and_Storytelling/Theatre_Appreciation_(Pipino)/', AU = 'https://bpb-us-e1.wpmucdn.com/sites.gatech.edu/dist/6/11/files/2017/12/Auslander-digital-liveness.pdf', PH = 'https://www.cambridge.org/core/journals/the-drama-review/article/notes-on-hope/FF352A75E541C0DFB8CFDCDC5A95596A', HZ = 'https://www.gutenberg.org/cache/epub/59506/pg59506-images.html';

export default {
  collection: 'film', chapter: 1, title: 'Watching closely',
  summary: String.raw`A performance happens in time and is gone. This chapter gives you tools for looking at it with care. You test what counts as a performance at all, say what was there before you judge it, find out what each kind of record keeps, and take a live evening apart. You ask why a row of still pictures seems to move, where viewers cut a scene into events, and how two people can code the same gesture and agree. The audience is part of the event too, and even the start and end of its applause can be measured. At the end stand the many crafts behind one evening, and an old argument about why live shows tend to grow dearer.`,
  items: [
    {
      num: '1.1', kind: 'Concept', name: 'What counts as a performance?',
      deps: [], see: ['logic-2.3', 'ling-6.9'], tags: ['definitions', 'audience', 'theatre'], credit: 'Definitions: Peter Brook; Eric Bentley; WIPO Performances and Phonograms Treaty, 1996',
      refs: ['Mitchell (ed.), Theatrical Worlds, ch. 1: printed pp. 5 and 10 read', `Theatre Histories ch. 1${GUIDE}`, 'WIPO Performances and Phonograms Treaty, 1996, Art. 2(a)', 'Philosophy of Theater, Stanford Encyclopedia of Philosophy, § 3.1', 'About Performance: A Conversation with Richard Schechner, Arts 11(1), 14, 2022 (passages)', 'P. Brook 1968, E. Bentley, J. Hamilton 2007, D. Davies 2011, A. Boal 1974: not read; known from the sources above'],
      links: { 'Theatrical Worlds': TW, 'the treaty': 'https://www.wipo.int/wipolex/en/text/295578', 'Philosophy of Theater': 'https://plato.stanford.edu/entries/theater/', 'Schechner in conversation': 'https://www.mdpi.com/2076-0752/11/1/14' },
      statement: String.raw`Four rival answers, each cut down here to the marks it asks for:
- **Peter Brook** (of theatre): someone crosses a space while someone else watches.
- **Eric Bentley:** “A impersonates B while C looks on.”
- **A treaty of 1996** on performers’ rights: a literary or artistic work, or folklore, is performed.
- **A prepared routine** is enough, with or without an audience.
Write $m(x)$ for the marks of an event $x$. A definition that looks only at marks is a rule $d(x)=f(m(x))$. Two things follow.
(a) If a rule needs all the marks in a list, a longer list never lets in a new event.
(b) $$m(x)=m(y)\ \Rightarrow\ d(x)=d(y).$$
So if you count $x$ but not $y$ and their marks are equal, **no wording built on these marks can follow you**. You need a new mark, or a second look at your answer.`,
      idea: String.raw`A definition is a border, and each border makes its own strange neighbours. Brook’s one watcher lets in a football match. Bentley’s role shuts that out, and lets in a con man who plays a policeman. The treaty counts a song sung to nobody and leaves the match outside, for its purpose is rights in works. None of this shows a definition to be wrong. It shows what each one is for.
Two disputes hide in the marks. **Must there be an audience?** Some theories build it in. James Hamilton and David Davies hold that a routine shown to nobody is still a theatrical performance. **Must watchers know that they watch?** In Augusto Boal’s “invisible theatre”, actors play a prepared scene in public and the people around them usually do not know. Boal calls it theatre. If knowing is necessary, that name is a mistake.
The rule for clashes comes from (b). Sort the events into groups with equal marks. A rule must treat a whole group alike, so in each group it goes against the smaller side of your answers. Add these up, and you have the least number of clashes for any rule.`,
      caption: String.raw`**One event, four tests:** all four count the play. Switch off “someone watches”: two let go, two do not care. Go to event 20, the con man, and see who counts it. Go to event 5 and switch on “a watcher must know it”. Every mark is ours; change the ones you doubt. Then press “Our marks again”.
**Your own rule for twenty:** choose an event and say whether you count it (or tap its card twice). To see the machine at work, borrow the invented reader’s answers. Try the four rules, then “Closest simple rule”: three clashes are left, and no rule at all gets below two. The reason stands below the picture. Now go back, give the busker (event 9) a watcher, and return: the limit falls to one. A new fact about the event did what no new wording could.`,
      scope: String.raw`**Ours:** the list of twenty kinds of event and every mark on them. Several marks are open to doubt, and the page says which. With other marks other rules win, so the counts say something about this table only.
**Short forms:** the four rules are not complete theories. Brook’s sentence follows “I can take any space and call it a bare stage”, so somebody has to declare the space. The open textbook that quotes Bentley also names avant-garde performers as a challenge to such a definition. The treaty defines *performers*, for the sake of rights. That a football player or a witness falls outside is our reading of its words.
**Other views** do not fit into marks at all. Richard Schechner explains performance by “restoration of behaviour”: behaviour done again. That covers ritual and daily life as well as art, and little falls outside it.
A procession, a wedding or a court hearing may be a duty or an act of faith for those in it. “Watched” does not mean “a show”.`,
      viz: performanceViz,
    },
    {
      num: '1.2', kind: 'Method', name: 'Describe, interpret, judge',
      deps: ['film-1.1'], tags: ['criticism', 'evidence', 'reviews'], credit: 'William Hazlitt’s notices of Edmund Kean, 1814; the critic’s three tasks as reported of Monroe Beardsley, 1958',
      refs: [`Film Art ch. 11${GUIDE}`, 'Pipino, #TheatreAppreciation ch. 1.4: passage on critics read; ch. 3 (syllabus guide; not read for this page)', 'W. Hazlitt, A View of the English Stage (1818), in The Collected Works vol. 8, 1903, pp. 179–180', 'Beardsley’s Aesthetics, Stanford Encyclopedia of Philosophy (passages on criticism)', 'Aesthetic Judgment, Stanford Encyclopedia of Philosophy, § 2.4', 'M. Beardsley 1958 and F. Sibley 1959: not read; known from the two entries'],
      links: { 'Hazlitt’s notices': HZ, 'advice to reviewers': `${LIBRE}01%3A_Theatre_-_The_Basics/1.04%3A_How_to_Read_a_Play_and_Watch_a_Production`, Beardsley: 'https://plato.stanford.edu/entries/beardsley-aesthetics/', 'aesthetic judgement': 'https://plato.stanford.edu/entries/aesthetic-judgment/' },
      statement: String.raw`A sentence about a show can do three things:
- **report** what another watcher could have seen or heard: “the pauses in the voice”;
- **interpret** it, that is, say what it means or does: “a man brooding over one idea”;
- **judge** it: “too long”.
One sentence often does two of them, or all three, so tag layers and not sentences.
**A test for a review.** Strike out the judging words. For each verdict, look for words that are left and that another watcher could confirm or deny: reports, since an interpretation can be argued with but not checked. If there are some, a reader who was not there has a ground for agreeing or disagreeing. If there are none, they can only believe the critic or not.
This is a norm for writing. It does not say that reports are free of opinion, nor that a judgement is a mere matter of taste.`,
      idea: String.raw`On 27 January 1814 The Morning Chronicle printed William Hazlitt’s notice of Edmund Kean, who had played Shylock the night before. It is full of praise and blame. Strike the judging words, by our reading, and 215 of 438 words are left. Six of eight verdicts still have some ground in the text. Strike instead every *sentence* that judges, and 61 words are left; one verdict keeps its ground: the applause was deserved. **In this notice the evidence sits inside the judging sentences.** A reader who cuts out the opinions also cuts out most of the facts.
The ground can be thin. For “the pauses … were too long” we learn that there were pauses, in one or two instances. We do not learn how long. For “very respectably cast” we learn nothing. For Miss Smith we get a likeness to Mrs. Siddons, which is an interpretation.
Why three layers? An encyclopedia reports Monroe Beardsley’s view that the critic’s basic job is “to describe, interpret, and evaluate”. Beardsley is one advocate of the scheme, and we do not name an inventor.
Do the facts, once told, settle the verdict? Frank Sibley held that words such as “graceful” are not positively governed by conditions: no list of plain facts forces them. The same encyclopedia notes that some, such as elegance, do seem to be. The question is open.`,
      caption: String.raw`**Tag the notice:** read sentence 12 and switch on every layer you find in it. Go on with “Next sentence”, or pick a line in the small column. Then show our reading: rings are ours, filled dots are yours. Where they differ, look at the word that decides it.
**Strike the judgements:** choose a verdict and see what is left to stand on, in green. Say whether that is enough for you to disagree. Then strike whole sentences: most of the ground goes too. Verdicts 7 and 8 never had any. You can also strike by your own tags.
**Two nights:** six days later Hazlitt wrote again. For each topic decide: was the evening different, or only the words? Then read what the second notice itself claims.`,
      scope: String.raw`**The text** is complete: 15 sentences of the first notice and 9 of the second, as Hazlitt reprinted them in 1818, from the edition of 1903. We did not compare them with the newspaper. Both are in the public domain.
**The tags** and the list of eight verdicts are our reading, not a key. “General, loud” is a report that already leans towards praise, and “abrupt and harsh” could be tagged twice. Another careful reader would strike a different number of words.
**The part:** Hazlitt writes of Shylock’s “malignity”. The role of the Jewish moneylender has a long history of antisemitic staging, and the notice should be read with that in mind.
**The norm** that readers “should be able to form an opinion about the production from your writing” is advice to student reviewers in an open textbook. It is not a finding about what reviews do. A short notice may serve another purpose, such as telling people what is on.
**One critic, two evenings.** Nobody can now check either night. That a passage is checkable means only that somebody in the house could have checked it.`,
      viz: criticViz,
    },
    {
      num: '1.3', kind: 'Concept', name: 'What a script, score or film leaves out',
      deps: ['film-1.1'], see: ['music-8.17', 'sig-7.3'], tags: ['records', 'notation', 'documentation'], credit: 'On whether a performance can be kept: Peggy Phelan, 1993; against a built-in difference: Philip Auslander, 2012',
      refs: [`Theatre Histories ch. 1${GUIDE}`, 'Theatrical Worlds ch. 3, printed p. 78 (the prompt book)', 'Pipino, #TheatreAppreciation ch. 2.3, The Director', 'Philosophy of Dance, Stanford Encyclopedia of Philosophy, §§ 1.1–1.2 in part', 'P. Phelan 2024, Notes on Hope: Revisiting Unmarked 30 Years Later, TDR (opening pages)', 'P. Auslander 2012, Digital Liveness, PAJ 102, 3–11', 'N. Goodman, Languages of Art; G. McFee; P. Phelan 1993: not read; known from the sources above'],
      links: { 'the prompt book': TW, 'the director': `${LIBRE}02%3A_Professionals_in_the_Theatre_-_Who_Does_What/2.03%3A_The_Director`, 'Philosophy of Dance': 'https://plato.stanford.edu/entries/dance/', 'Notes on Hope': PH, 'Digital Liveness': AU },
      statement: String.raw`Every record keeps chosen features and drops the rest. Let $a_r(q)$ say how far record $r$ answers question $q$: $1$ for yes, $\tfrac12$ for in part, $0$ for no. Take the best answer that a set $S$ of records holds:
$$A_S(q)=\max_{r\in S}a_r(q).$$
- Another record never makes $A_S$ smaller.
- **A question that no record answers stays open, however many you keep.**
More of the *same* record is a different matter. If one person starts to move a time $g$ before another, and a camera takes $f$ frames a second from a random start, some frame shows the order with chance
$$\min(1,\,g f),$$
provided both people are in the picture. For someone outside it, the chance is $0$ at every $f$.`,
      idea: String.raw`A script holds words. A prompt book is the script marked up with movement, acting notes and the cues for light and sound. It answers “where” and “when”. A movement score follows a limb, and also holds what goes on where no camera looked. But all three keep the **plan**. A film or a watcher keeps **one night**, from one place.
So a film is not simply the fullest record. In our table it scores the most points, 6 of 10, from four full answers and four halves. The prompt book has five full answers and one half. And still one frame cuts out a whole person. Finer time does not mend that. In a film with many frames you see better what it already shows.
Can the right set of records keep everything? In our scene no. The audience needs its own witness. And what a pause was *meant* to say is in none of the seven; at best somebody has written a note about it.
Is something always lost in principle? Peggy Phelan wrote in 1993: “Performance cannot be saved, recorded, documented …”. In 2024 Phelan reprinted the passage and regretted that it had come to stand for the whole book. Philip Auslander denies that live and recorded differ by their very nature. This page cannot decide that. It only shows which questions a given record answers.`,
      caption: String.raw`**One scene, seven records:** play the invented scene, then set the moment to 11.6 s. Go through the records and look for the servant. Choose a question and ask whether the record in front of you answers it. If you disagree with our mark, change it.
**Cover the ten questions:** keep the film alone, then add the movement score and the script. That is the best the first five records can do: eight answers and two halves. Now add the watcher’s notes and see the audience appear. The last column stays half empty with all seven. Then let the company stray from the plan: three records lose their certainty at once.
**A finer film:** the host moves 100 ms before the guest. At 4 frames a second, move the first frame and watch luck decide. At 10 the order is sure. The servant stays unknown up to 120 frames. Move the left edge of the picture to 0.9 m, and 20 frames are enough for all three.`,
      scope: String.raw`**Invented:** the scene, its twenty seconds, the notes and the table of marks. “Best set” means best for these ten questions and these marks. Ask other questions and another record wins. Points count all questions alike, which nobody has to accept.
**Doubtful marks:** a film catches laughter but not the faces in the house, so it gets a half. Without a calibrated microphone it tells which line was louder, not how loud it was. A script may hold the author’s words about a pause, not the meaning itself.
**The movement score** here is our own simple sign system, not Labanotation. An encyclopedia of philosophy says that dance notations “are controversial, and none is used or accepted universally”.
**What makes it the same work?** Nelson Goodman ties a work to a score that states its essential features. Critics answer that two dances can follow one score and hardly count as the same work. Graham McFee asks only that a score be possible in principle. The entry adds that video does not fix the work either.
**The camera** is ideal: sharp frames, no exposure time, and a movement visible as soon as it starts. The servant is set to start midway between the two others.`,
      viz: recordsViz,
    },
    {
      num: '1.4', kind: 'Concept', name: 'Is a live stream live?',
      deps: ['film-1.3'], see: ['music-1.4', 'epi-4.6'], tags: ['liveness', 'broadcast', 'audience'], credit: 'Philip Auslander, 1999 and 2012; survey of NT Live: NESTA, 2010',
      refs: [`Theatre Histories ch. 15${GUIDE}`, 'Auslander, Liveness (doi 10.4324/9781003031314): the book was not read', 'P. Auslander 2012, Digital Liveness: A Historico-Philosophical Perspective, PAJ 102, 3–11 (read in full)', 'NESTA 2010, Beyond Live: Digital innovation in the performing arts, pp. 4–6 and Tables 4–5', 'H. Shoda, M. Adachi & T. Umeda 2016, How Live Performance Moves the Human Heart, PLoS ONE 11(4), e0154322 (abstract)', 'United States Code, title 17, § 101, “publicly”'],
      links: { 'Digital Liveness': AU, 'Beyond Live': 'https://pec.ac.uk/wp-content/uploads/2024/07/beyond_live.pdf', 'the heart-rate study': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4841601/', 'US copyright law': 'https://www.law.cornell.edu/uscode/text/17/101' },
      statement: String.raw`Philip Auslander gives the **default definition**: performers and audience share the same place *and* the same time. Usage has moved on. A “live broadcast” keeps only the time. “Recorded live” keeps neither.
“Live” therefore bundles several conditions. The page has five lights: same place, same time, uncut, the performers can hear you, and the outcome is still open for you. They can go out one by one.
Two of them are matters of delay. If you get each moment with delay $D$, a shout that takes as long to go back is heard on stage
$$2D$$
after the moment it answers. The end is open for you only while news by other ways takes longer than $D$.
**Zero delay does not exist.** Sound needs 87 ms for 30 m of hall. So “the same time” needs a border, and somebody has to choose it.`,
      idea: String.raw`A condition can be *needed* for your use of the word without being *enough*. One live case without it shows that you do *not* need it. One refused case that has it shows that it is not enough. But conditions that always come together cannot be told apart. Among our eight cases nobody shares the place without sharing the time, so the cases cannot show that a person who asks for the place also asks for the time. Your answers may differ for a play and for a match.
Auslander goes further. Liveness is, in Auslander’s words, “not an ontologically defined condition but a historically variable effect of mediatization”. Before recording, there was nothing for “live” to be opposed to. The need for the word came with radio: a listener could not tell whether the sound came from a studio or from a disc.
**Does the relay give less?** In June 2009 the National Theatre in London sent *Phèdre* to cinemas. Of 1,316 cinema-goers 88.2% said that they had felt an emotional response, and of 1,216 theatre-goers 72.7%. That does not show that a cinema moves people more. The two audiences had chosen their places. The third view builds the same gap out of two different mixes of people, in a model where the place does nothing at all.`,
      caption: String.raw`**Take the evening apart:** you sit 30 m from the stage. Now sit elsewhere: one hop over a satellite, 0.24 s, puts out only two lights. Switch on the line back to the stage, and one of them returns. Raise the delay past 10 s, then past 30 s, and watch the same time and the open outcome go. Move your own borders: the lights follow. With an hour’s delay your shout comes too late for anyone to hear.
**Where is your border?** Mark the eight cases for a play, then for a concert and a football match. The small table shows which lights all your live cases share; the text looks for the fewest that already fit. The two “fill in” buttons give Auslander’s default definition and the broadcaster’s usage. After either of them one light is already enough here. Then change one answer and see whether a rule still fits.
**Was the cinema worse?** Blue is the survey. Give the two houses different shares of easily moved people: 86 in the cinema and 55 in the theatre. The model now meets both bars, and nothing in it depends on the place.`,
      scope: String.raw`**The lights** are our list, and the marks of the eight cases are ours. We count 5 s as the same time and half an hour as too late. The first view assumes a show of two hours, seen at its middle, and a way back as long as the way to you. The satellite hop is the least possible, straight up and down; real relays take longer.
**The survey** covers one production, made with the theatre as partner. The report calls selection bias “very small”, but that check asked whether those who answered were like their own audience. It does not make the two audiences alike. Cinema-goers had also expected less, and saw close-ups. Our model shows only that a different mix *could* make the gap, not that it did; its four numbers were chosen to fit two. The margin of chance for the gap is about 3 points.
**Not all “live” screenings were live:** some in North America were shown the same day with a time-zone delay.
**A study with bodies:** 37 listeners heard pianists live and, about ten weeks later, recordings of the same performances. Heart rate was higher for the faster piece than for the slower one only in the live condition. But live always came first, and the recording had sound without a picture. It says nothing about streams.
**Law is another matter:** in the United States a transmission to the public counts as public performance even if people receive it at different times.`,
      viz: liveViz,
    },
  ],
};
