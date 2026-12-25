// Film, Theatre and Dance, chapter 1, part b: 1.5–1.7. Views in ch01b.viz.js, models in ch01b.model.shared.js.
import { codingViz, eventsViz, flickerViz } from './ch01b.viz.js';

const FL = 'https://doi.org/10.3390/vision7010026', W83 = 'https://ntrs.nasa.gov/citations/19830025267', AN = 'https://faculty.uca.edu/wsmeador/ccsmi/ccsmi/classicwork/Myth%20Revisited.htm', MU = 'https://www.gutenberg.org/cache/epub/15383/pg15383.txt';
const ZA = 'https://www.frontiersin.org/articles/10.3389/fnhum.2010.00168/full', MZ = 'https://sites.wustl.edu/thedcl/files/2017/09/maglianoandzacks2011-22vhbrv.pdf', SG = 'https://doi.org/10.3758/BF03213801';
const guide = (n) => `Film Art ch. ${n} (syllabus guide; not read for this page)`;

export default {
  collection: 'film', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Phenomenon', name: 'Flicker, frames and “persistence of vision”',
      deps: ['psych-7.1'], tags: ['flicker', 'frame rate', 'apparent motion'],
      credit: 'Hugo Münsterberg, 1916; Joseph Anderson and Barbara Fisher, 1978; Joseph and Barbara Anderson, 1993',
      refs: [guide(1), 'Fernandez-Alonso, Innes & Read 2023, Vision 7(1), 26 (abstract, results, tables)', 'Watson, Ahumada & Farrell 1983, The Window of Visibility, NASA TP-2211 (summary, experiments 1 and 3)', 'J. & B. Anderson 1993, The Myth of Persistence of Vision Revisited, J. Film and Video 45(1), 3–12', 'H. Münsterberg 1916, The Photoplay (chapter on depth and movement, in part)', 'Davis, Hsieh & Lee 2015, Scientific Reports 5, 7861 (abstract)', 'SMPTE 431-1-2006, D-Cinema Quality (luminance clause)', 'W3C, WCAG 2.2, criterion 2.3.1', 'Anderson & Fisher 1978 (not read; known from the 1993 article)'],
      links: { 'flicker limits measured': FL, 'smooth motion measured': W83, 'myth of persistence': AN, 'The Photoplay, 1916': MU, 'artefacts at 500 Hz': 'https://doi.org/10.1038/srep07861', 'cinema brightness': 'https://pub.smpte.org/doc/st431-1/20060418-pub/st0431-1-2006.pdf', 'flash safety': 'https://www.w3.org/TR/WCAG22/' },
      statement: String.raw`A film projector shows still pictures with darkness between them. Two different things must succeed.
**Steady light.** A flickering light looks steady above a limit, the *critical flicker frequency*. It depends on brightness, on size and on the place in the field of view.
**Smooth movement.** Pictures in a row look like movement if their steps in space and time are small enough.
A shutter with $b$ blades shows each of $f$ pictures a second $b$ times, evenly spaced:
$$\text{flashes a second}=f\,b,$$
$$\text{new pictures a second}=f.$$
More blades can cure flicker. They leave the steps of the movement exactly as they were: at speed $r$ each new picture is $r/f$ further on.
“Persistence of vision” does not explain the movement. If pictures merely lingered and blended, we should see a **pile of still pictures**.`,
      idea: String.raw`**Light.** The flicker limit rises about in a straight line with the logarithm of the light on the retina (Ferry–Porter law). With five observers and a light 5.7° wide, 35° to the side, a study of 2023 found 18.2 to 25.5 Hz more for each factor of ten, up to a limit near 90 Hz. For a light 10° wide, tested with only two of them, the limit was near 100 Hz. For the centre of sight it cites an older ceiling of 50 to 60 Hz.
**Movement.** Watson, Ahumada and Farrell asked when a line shown in steps can no longer be told from a line that glides. The rate needed grew with the speed $r$ (degrees a second), roughly as
$$33+13\,r\quad\text{and}\quad 30+6\,r$$
pictures a second for their two observers. That is far above 24. Movement is plainly *seen* at 24; it is just not the same as real movement.
**Lingering.** Hugo Münsterberg wrote in 1916 that “the apparent movement is in no way the mere result of an afterimage”. Joseph Anderson and Barbara Fisher (1978) and Joseph and Barbara Anderson (1993) made the case again: lingering pictures would give “a static collage”. The second mode adds a test of our own: run the film backwards. How the brain does build movement is still studied; see lesson psych-7.1.`,
      caption: String.raw`**Two projectors.** 24 × 2 and 16 × 3 give the same 48 flashes a second, but the lit pieces climb in steps of different size. Raise the blades to 3: your point in the right plot goes straight **up**, and the steps do not change. Raise the speed of the object: in the right plot only the purple limits move. Now raise the new pictures until your point has passed both purple lines. Change the brightness: only the orange band moves. Set the new pictures back to 24, then play the shutter slowly, or step from flash to flash.
**Pictures that linger.** The gold frame marks what is still there just after a new picture. The two piles, forwards and backwards, are the same. Let the pictures fade evenly: now the newest one stands out. Let the eye follow the walker: the body falls together and the street piles up instead. Shorten the lingering to 40 ms at 24 pictures a second: only one picture is left, and nothing is joined.`,
      scope: String.raw`**Safety.** Nothing on this page flashes at real speed. The slow play shows at most two flashes a second, on small dots. (The web guideline is no more than three a second, or a small area. It lowers the risk; it is not a guarantee for everyone.) A 60 Hz screen could not show 24, 48 and 72 flashes evenly anyway.
**The orange band** is no single truth. It spans the study’s two fitted curves (lights 5.7° and 10° wide) and pupils of 4 and 6 mm. The curve for 10°, which sets the top edge, rests on two people. The curves are for LED light seen at the edge of sight, fitted for bright light; below 80 cd/m² at least one value is extended beyond that. 48 cd/m² is the nominal white of digital cinema. With sharp edges and moving eyes, artefacts were seen above 500 Hz.
**The purple lines** are rough: two people, lines fitted by eye, 75% correct as the limit. A later experiment of the same report gave other numbers for the same two people. Blur in a filmed picture lowers the rate needed.
**Our assumptions:** the shutter is open for half of each cycle, and flashes are evenly spaced. “Stays, then goes” is the simplest form of lingering.
**Persistence is real.** Afterimages and visible persistence exist and may help to steady the light. What fails is the step from lingering to movement. Peter Mark Roget’s paper of 1824, often named as the origin, is about a turning wheel that seems to stand *still*.`,
      viz: flickerViz,
    },
    {
      num: '1.6', kind: 'Phenomenon', name: 'Cutting the stream into events',
      deps: ['film-1.2'], see: ['psych-7.1'], tags: ['event segmentation', 'editing', 'confounding'],
      credit: 'Darren Newtson, 1973 (unit marking); Jeffrey Zacks and colleagues',
      refs: ['Magliano & Zacks 2011, The Impact of Continuity Editing in Narrative Film on Event Segmentation, Cognitive Science 35(8), 1489–1517 (pp. 9–13 of the early copy, Fig. 2)', 'Zacks, Speer, Swallow & Maley 2010, The Brain’s Cutting-Room Floor, Frontiers in Human Neuroscience 4, 168 (method, behaviour, appendix)', 'Schwan, Garsoffky & Hesse 2000, Memory & Cognition 28(2), 214–223 (abstract)', 'Newtson 1973 (not read; known from the papers above)'],
      links: { 'cuts and events, 2011': MZ, 'The Red Balloon marked, 2010': ZA, 'moving the cut, 2000': SG },
      statement: String.raw`What we watch has no gaps, yet we see it as a row of **events**: she comes in, she reads, she leaves. Darren Newtson’s task makes the borders visible. Viewers press a button whenever, to them, one meaningful unit ends and the next begins. They do it once for the smallest units and once for the largest.
Such studies find three things (our numbers come from one short film, *The Red Balloon*, 1956):
- People agree well on where many borders lie, but differ widely in how many they mark. There is no single right answer.
- Borders of large units tend to be borders of small ones too.
- Marks gather where the **situation** changes: place, time, persons, objects, goals. The more things change at once, the likelier a mark.
A **cut** changes the whole picture in an instant. Whether it makes a border by itself is a separate question, because film-makers put cuts where the story changes.`,
      idea: String.raw`**Sizes.** In a study with 24 viewers a large unit lasted 59 s on average and a small one 23 s. The number of large marks was 40 a person, with a standard deviation of 26. Of the 5-second stretches, 25.5 a person were marked both times; chance would give 13.8.
**Move the cut.** Schwan, Garsoffky and Hesse (2000) showed 40 people two activities, with cuts either at the natural breaks or elsewhere. By their abstract, marks followed the breaks of the action and were “largely unaffected” by the cuts. That is the logic of the second mode: compare the same place with and without the cut.
**Raw counts mislead.** In the study with 24 viewers, stretches with a cut, taken alone, had 1.42 times the odds of a small-unit mark. With changes of the situation held equal, the factor was 0.87 for small units (not reliably different from 1) and 0.70 for large ones.
**The two film studies differ.** Magliano and Zacks (2011) counted kinds of cuts. For large units only a break in the *action* stood out. For small ones even smooth cuts went with somewhat more marks. The authors suspect changes that they had not coded, such as new characters.`,
      caption: String.raw`**Mark the scene.** Choose the smallest units, press *Play the scene*, and press *One thing ends here* whenever a unit ends. (You can also move the slider and mark.) The audience is hidden while the scene runs. Do it again for the largest units. How many of your large marks have a small one beside them?
**Move a cut.** Go back to the smallest units. The cut stands at 18 s, in the middle of the reading. For viewers who follow the action, the green area and its outline (the film without a cut) agree everywhere: a cut adds nothing. Move it to 22 s: 16 of 24 now mark near the cut, but just as many do without it. A test with the cut only *there* proves nothing. Choose *the cut* as the audience and move back to 18 s to see the other answer. Then play and mark the scene yourself, with the cut in several places.
**Cuts in a real film.** The cut’s own effect is 0.87, below 1, yet the raw ratio is above 1. Move the preference to 0: the raw ratio falls below 1 as well. Switch to the largest units, press the button for their own effect, and raise the preference again: cuts seem to bring marks although each one takes some away.`,
      scope: String.raw`**Invented:** the scene, the audience and its rules. The view shows how to test an idea; it is no evidence about people. Nor is it a test of you. Once you have seen the scene you know it, so later rounds are not independent.
A mark “near” a place comes between 0.5 s before it and 1.5 s after it: our choice, as presses come late.
**Counts differ.** Both real studies use one film made for children. The 2010 paper counts 398 five-second stretches, the 2011 paper 455, so their numbers are not merged here. The left plot of the third mode uses the 2010 numbers of stretches with 0 to 5 changes; the chance of a mark, and that 40% of stretches have a cut, are ours. A preference of 0.4 was picked to come near the study’s raw ratio, so that agreement is no evidence. The paper prints some of its factors as “log odds”. A value below 1 goes with a negative test statistic, so we read them as odds ratios.
**The bars** were read by eye from Fig. 2 of the 2011 paper, to about 1 point. “Smooth” is a continuity cut, “jump” a break in place or time, “action” a break in the action as well; every one of the last kind is also a jump. In the smaller of that paper’s two samples the effect of action on large units was not reliable (p = 0.096).
**Instructions matter.** In the 2010 study, people who marked very few units in practice were asked to try again, and all had seen the film once before. The film is under copyright; no picture from it is shown.`,
      viz: eventsViz,
    },
    {
      num: '1.7', kind: 'Method', name: 'Coding a performance so that others agree',
      deps: ['film-1.6', 'epi-2.9', 'exper-10.4'], tags: ['codebook', 'Cohen’s kappa', 'gesture'],
      credit: 'Jacob Cohen, 1960 (kappa)',
      refs: [guide(8), 'Shankar & Bangdiwala 2014, Observer agreement paradoxes in 2 × 2 tables, BMC Medical Research Methodology 14, 100 (introduction, methods in part)', 'Bernardet and others 2019, Assessing the reliability of the Laban Movement Analysis system, PLoS ONE, 0218179 (method, reliability results)', 'Cohen 1960; Feinstein & Cicchetti 1990 (not read; known from Shankar & Bangdiwala)'],
      links: { 'kappa and its paradoxes': 'https://doi.org/10.1186/1471-2288-14-100', 'Laban analysts compared': 'https://doi.org/10.1371/journal.pone.0218179' },
      statement: String.raw`To count gestures, glances or steps, someone must **code** them: give each unit one label from a list. A **codebook** says what each label means. It is good enough when two people who code the same units, alone, mostly write the same.
Let $p_o$ be the share of units coded alike. Let $p_e$ be the share expected if both kept their own totals but coded independently. Cohen’s **kappa** is
$$\kappa=\frac{p_o-p_e}{1-p_e}.$$
It is 1 for full agreement and 0 at the level of chance. It can be negative, and it is not defined when both coders use one and the same label throughout.
A higher kappa after a change of the codebook has two possible reasons. People may now **see alike**. Or the hard, rare cases may have been **taken off the list**. Kappa alone cannot say which. So report the table, $p_o$, $p_e$, the number of units and the agreement for each label.`,
      idea: String.raw`**Rules beat words.** “Draws attention” and “goes with the rhythm” can both be true of a jabbing finger. A sharp rule names what can be seen and says which rule comes first. Then a gesture that fits two descriptions gets one label.
**Three ways to change kappa.** Settling a dispute moves a unit onto the diagonal: $p_o$ rises. Dropping a rare label removes its units, disputes and all. Joining two common labels can raise $p_o$ and still *lower* kappa, because one label then covers nearly everything and $p_e$ jumps. In the invented table, joining “point” and “beat” takes $p_o$ from 0.74 to 0.90 and kappa from 0.55 down to 0.39.
**Units first.** Ten equal codes for ten slices of one gesture are not ten agreements. Decide what one unit is (lesson 1.6) before coding.
**A real case.** In 2019, 18 certified Laban Movement Analysts each compared 22 pairs of gesture clips, with 27 possible codes. Krippendorff’s alpha, a relative of kappa for many coders, was 0.47 for their first choice. It was 0.68 when for each person the answer that fitted the others best was picked; that way of choosing raises it.`,
      caption: String.raw`**Code the gestures.** Look at the disagreements (red bars) under the vague book, and find the gesture that caused one with the slider. Take the book with only “shape” rewritten, then the sharp one. Now choose *me* and code all 24 yourself, once with the vague book and once with the sharp one. Which rule helped you, and which do you find wrong?
**Why did kappa rise?** Settle five disputes: kappa goes from 0.55 to 0.63, along the blue line. Go back to 0 and drop “shape” instead: 0.62, almost the same. But nobody sees anything better; 14 gestures have left the table. Then join “point” and “beat”: more are alike, and kappa falls.
**What is one unit?** Each gesture is cut into five bins, and every bin repeats its gesture’s code. Kappa stays; the orange interval is too narrow. Move the slider to 1 and the two methods meet.`,
      scope: String.raw`**Invented:** the gestures, the three-label list, coders A and B, and the table of 100 gestures. The first mode has 24 gestures, too few to rank codebooks. Coder A slips once with the sharp book, coder B twice, because we made it so.
**Conditions of kappa:** two coders, the same units, labels that exclude each other, units coded independently. It treats all disagreements as equally bad. For ordered labels (small, middle, large) a weighted kappa fits better. Kappa depends on how common each label is, so values from different material are hard to compare; lesson epi-2.9 shows this. Words such as “substantial” for a range of kappa are conventions.
**Agreement is not truth.** Two coders trained with the same wrong rule can reach 1. A sharp rule can also be a poor one: it may leave out what matters in the dance or the talk. These labels say nothing of what a gesture means in a given community; a sign language, for example, is a language and needs people who know it.
**The interval** takes 2,000 samples drawn again from the table and drops the outer 2.5% on each side. It treats gestures as independent. Those of one speaker may not be, so even the blue interval can be too narrow. That all bins of a gesture repeat its code is the extreme case.
**The Laban study:** all its analysts were women trained by one institute. Alpha for 18 people is not Cohen’s kappa for two.`,
      viz: codingViz,
    },
  ],
};
