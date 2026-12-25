// Literature and Storytelling, chapter 1, part c: 1.9 and 1.10. Views in ch01c.viz.js, models in ch01c.model.shared.js, numbers and story in ch01c.data.shared.js.
import { empathyViz, gapsViz } from './ch01c.viz.js';

const GUIDE = '(syllabus guide; not read for this page)', ABSTRACT = '(abstract only)';

export default {
  collection: 'lit', chapter: 1,
  items: [
    {
      num: '1.9', kind: 'Hypothesis', name: 'Does fiction train empathy? (contested)',
      deps: ['psych-12.11', 'stat-7.13'], see: ['stat-7.6', 'stat-6.17', 'epi-8.8'], tags: ['empathy', 'replication', 'effect size'], credit: 'Kidd & Castano, 2013 (the claim for short literary passages)',
      refs: ['Kidd & Castano 2013, doi:10.1126/science.1239918', `Panero et al. 2016, doi:10.1037/pspa0000064 ${ABSTRACT}`, 'Camerer et al. 2018, Nature Human Behaviour 2, 637–644, and its supplement', `van Kuijk et al. 2018, Collabra: Psychology 4(1) ${ABSTRACT}`, `Dodell-Feder & Tamir 2018, J. Exp. Psychol. General 147, 1713–1727 ${ABSTRACT}`, `Wimmer et al. 2024, J. Exp. Psychol. General 153, 1464–1488 ${ABSTRACT}`, `Chlebuch, Goldstein & Weisberg 2020, Scientific Study of Literature 10(2) ${ABSTRACT}`, `LHN: Narrative Empathy ${GUIDE}`],
      links: { 'the 2013 paper': 'https://gwern.net/doc/culture/2013-kidd.pdf', 'attempt of 2016': 'https://pubmed.ncbi.nlm.nih.gov/27642659/', 'repeat of 2018': 'https://gwern.net/doc/statistics/bias/2018-camerer.pdf', 'its supplement': 'https://static-content.springer.com/esm/art%3A10.1038%2Fs41562-018-0399-z/MediaObjects/41562_2018_399_MOESM1_ESM.pdf', 'repeat of experiment 5': 'https://repub.eur.nl/pub/111968/', 'pooled 2018': 'https://pubmed.ncbi.nlm.nih.gov/29481102/', 'pooled 2024': 'https://pubmed.ncbi.nlm.nih.gov/38602788/', 'fiction or reading?': 'https://par.nsf.gov/servlets/purl/10309042' },
      statement: String.raw`**The claim:** reading a few pages of literary fiction makes people better, for a while, at telling what others feel. In 2013 David Kidd and Emanuele Castano reported five experiments in its favour. Four of them used the Eyes Test: choose the word that fits a photograph of a pair of eyes.

The size of an effect is the gap between two groups, in units of the spread of scores:
$$d=\frac{\bar x_{\text{fiction}}-\bar x_{\text{other}}}{s}.$$
Chance alone moves $d$ by about $\sqrt{2/n}$ with $n$ readers in each group. A result is called significant if chance would make a gap so wide in under 5% of cases.

**What is in dispute.** The first experiment gave $d\approx0.56$. Its large repeat of 2018 gave $-0.05$. Pooled studies give about $0.14$, for fiction of many kinds.`,
      idea: String.raw`**In a small study only a large effect can count as significant.** With 43 readers in each group, only gaps of $d\ge0.43$ or so pass the 5% line. Suppose the truth is $0.14$. Then about 10% of such studies pass, and those that do overstate the effect: their average size is $0.53$, almost four times the truth. About one in twenty of them even points the wrong way. If only passing studies are printed, readers see large effects where there is a small one, or none.

**What helps is size.** To find $d=0.14$ in 80% of studies takes 802 readers in each group. For $d=0.56$, 52 are enough.

**This does not show that the first study was wrong.** It shows how little one study of that size can tell. The question also has parts. Is it fiction, or any reading? Is it the Eyes Test, or empathy? Naming a look is a skill, not kindness.`,
      caption: String.raw`**One study:** the scores are invented. Shuffle the labels once and watch the colours mix; then slide to 2,000 shuffles. The red share is the chance that luck makes so wide a gap. Set the built-in effect to 0 and press *New readers*: now and then luck alone looks like a discovery. **Many studies:** start with every study printed; the orange mean sits near the green truth. Let journals print *only p < .05*, and it jumps away. Then print only results *in favour*, set the true effect to 0 and slide the studies to 1,000: some 15 to 35 false alarms fill the shelf, and nothing else. Go back to 0.14 and raise the readers to 800: the jump all but goes. **The real studies:** slide the supposed effect. At 0.14 the repeat is under 5%, at 0.05 the first study is. No size keeps both at 5%. Now tick that the first study was picked because it was significant, and some sizes do.`,
      scope: String.raw`**The first study.** Experiment 1 compared literary fiction with nonfiction (86 people; means 25.90 and 23.47 of 36). Experiments 2 to 5 compared it with popular fiction. Experiment 2 used whole faces, and its overall effect was only marginal. The authors called the findings preliminary.

**The repeats.** Panero and others (2016, 792 people) found no significant advantage; people who knew more authors did score higher. Camerer and others (2018, 714 people) repeated experiment 1 only. They chose studies *because* these had reported a significant effect. Kidd and Castano answered that experiment 1 was weak in design and that people who hardly read should be left out; the replicators replied that they had followed the original. Van Kuijk and others (2018) repeated experiment 5 with results “largely consistent” with it. Yet the direct repeats pooled gave them a small, non-significant effect that varied much.

**The pooled studies.** Dodell-Feder and Tamir find $0.15$–$0.16$ and no sign of publication bias. Wimmer and others find $0.14$ (0.06 to 0.21) over several outcomes, significant for empathy and mentalising only, and smaller when the rival is nonfiction. Chlebuch and others found that reading anything went with higher scores than reading nothing. Links with *lifetime* reading cannot show which causes which.

**Our models** assume two equal groups, bell-shaped scores and a two-sided test. “Not given” in the chart means: not in the abstract, which is all we read. The published correlations were turned into $d$ by us. The purple line pools other texts and tests, so it is no verdict on the first study. That a selection *can* explain a gap does not prove that it did.`,
      viz: empathyViz,
    },
    {
      num: '1.10', kind: 'Concept', name: 'The reader fills the gaps',
      deps: ['lit-1.1'], see: ['ling-6.8'], tags: ['reader', 'gaps', 'inference', 'Kate Chopin'], credit: 'Roman Ingarden, 1931 (places of indeterminacy); Wolfgang Iser, 1970s (gaps, the implied reader)',
      refs: ['Fry lect. 4', 'LHN: Reader', 'K. Chopin, The Story of an Hour (1894), text of the Kate Chopin International Society', 'K. Chopin, Complete Novels & Stories (The Library of America, 2000), pp. 756–758 (compared word for word)', `McKoon & Ratcliff 1992, Inference during reading, Psychological Review 99, 440–466 ${ABSTRACT}`, 'Ingarden 1931; Iser 1970–1978; Fish 1981; Mailloux 1982 (not read; known from LHN: Reader and Fry)'],
      links: { story: 'https://www.katechopin.org/story-hour/', 'the same, Library of America': 'https://loa-shared.s3.amazonaws.com/static/pdf/Chopin_Story_Hour.pdf', 'Reader (handbook)': 'https://www-archiv.fdm.uni-hamburg.de/lhn/node/52.html', 'lecture on Iser': 'https://oyc.yale.edu/english/engl-300/lecture-4', 'inference in reading': 'https://pubmed.ncbi.nlm.nih.gov/1502273/' },
      statement: String.raw`No story says everything. It **states** some things in so many words. It **implies** others. The rest it leaves open, and the reader fills it in, often without noticing.

Roman Ingarden (1931) spoke of *places of indeterminacy* in a text, which readers make concrete. For Wolfgang Iser the work of art is neither the text alone nor the reader’s version. It lies where the two meet.

One line can be tested. If a claim is *stated*, you can point to the words. Between *implied* and *my own addition* there is no such test. There you can only call witnesses: sentences that speak for a claim, and sentences that speak against it.`,
      idea: String.raw`Kate Chopin’s “The Story of an Hour” has 1,012 words, and its greatest event is missing. A man walks in. There is a cry, and a friend moves “to screen him from the view of his wife”. “But Richards was too late.” The next words are “When the doctors came”. No sentence says that she saw him, or when and how she died. Most of us would swear that we read it.

**Not all fillings are alike.** Some the text all but forces: she saw him, since Richards was too late. Some it invites: the marriage was a burden. Some are ours alone. Gail McKoon and Roger Ratcliff argued in 1992 that readers draw only a few inferences automatically: those that lie close at hand, or that join one sentence to the next. Richer ones serve a purpose.

**Sentences carry unequal weight.** One claim may rest on three sentences, another on a single one. Remove that one, and the claim is yours alone.`,
      caption: String.raw`**Read with stops:** the story is complete. At each stop choose a guess, say whether the text implies it or you add it, and turn the page. Green lines mark later words that speak for a guess of yours, broken red ones words against it. At the last page look back: which guesses did the story never answer? **Pin the claims:** take claim 1 and call it stated. Then find the words and press *These words state it*. If they do not say it, the card slides back. Judge a claim to see its witnesses in the map; each column is one sentence. **Cut a sentence:** cut sentence 40, “And yet she had loved him—sometimes.” One claim is no longer stated; *his* love for her stands. Restore the story, then find the single sentence that carries the claim about Richards.`,
      scope: String.raw`**What is checked and what is not.** The page checks only whether words state a claim, and even that is our reading of them. Which sentences speak for or against a claim is our choice. We print it so that you can disagree. No verdict between *implied* and *mine* is marked right or wrong.

**The dispute.** Iser held that a text guides how its gaps are filled. Stanley Fish objected to his clear line between what is fixed in a text and what is open. Steven Mailloux found that he gives the text too much weight and the reader’s freedom too little. Paul Fry adds that Iser prizes surprise, and so undervalues fiction whose pleasure is to feel simply real. A page with a fixed key would settle this dispute by the back door.

**The last sentence** gives the opinion of the doctors, not of the narrator. “She died of joy” is their claim.

**The text** is that of the Kate Chopin International Society; the Library of America edition has the same words. The story first came out in *Vogue* in December 1894 as “The Dream of an Hour”. A reprint of January 1895 made two changes, which are included here; one adds “her” in “no one to live for her”. We saw neither printing. At least one copy on the web drops the sentence “But Richards was too late”, and with it the strongest sign that she saw him. The pages and stops are ours.`,
      viz: gapsViz,
    },
  ],
};
