// Textiles, Ceramics and Craft, chapter 1, part c: 1.7 to 1.9. Views in ch01c.viz.js, models in ch01c.model.shared.js, museum pictures and counts in ch01c.data.shared.js.
import { makerViz, skeuomorphViz, textilityViz } from './ch01c.viz.js';

const GUIDE = '(syllabus guide; not read for this page)', CMA = 'https://openaccess-api.clevelandart.org/api/artworks/';

export default {
  collection: 'craft', chapter: 1,
  items: [
    {
      num: '1.7', kind: 'Phenomenon', name: 'Skeuomorphs: one material dressed as another',
      deps: ['craft-1.1'], see: ['epi-6.8'], tags: ['skeuomorph', 'material', 'ornament'], credit: 'the word: H. Colley March, 1889',
      refs: ['Adamson, “Material”', `Adamson is Thinking Through Craft ${GUIDE}`, 'H. Colley March, The Meaning of Ornament, Trans. Lancashire and Cheshire Antiquarian Society 7 (1889) 160–192, pp. 160–175', 'T. Chappel, R. Fardon & K. Piepel, Brass skeuomorphs, Vestiges 7(1) (2021) 93–101', 'Vitruvius, The Ten Books on Architecture, IV.2, tr. M. H. Morgan', 'S. Rotroff, review of Vickers & Gill, Artful Crafts, Bryn Mawr Classical Review 1995.08.08', 'M. Vickers & D. Gill, Artful Crafts, 1994 (not read; known from the review)', 'Cleveland Museum of Art, Open Access records of the seven objects (CC0)'],
      links: { 'March (1889)': 'https://archive.org/details/transactionslan06socigoog', 'Verre brass (2021)': 'https://ora.ox.ac.uk/objects/uuid:4ec65cc8-82b0-4c1c-95c0-c81f986fa331', Vitruvius: 'https://www.gutenberg.org/ebooks/20239', 'review (1995)': 'https://bmcr.brynmawr.edu/?p=20584', 'museum records': CMA },
      statement: String.raw`A **skeuomorph** is a detail that an earlier material or way of making needed, and that is kept in a new one which does not need it. The claim takes two proofs:

- an older made thing had the detail first;
- in the new thing the detail no longer does its old job.

A shared shape proves neither. The second proof concerns the *old* job only; the detail may have found another. The first proof concerns when the crafts *began*, and the oldest finds can mislead. Let metal start $L\ge0$ years before clay, and let finds turn up at random at steady rates $m$ and $c$ per year. Then the oldest find is clay with chance

$$P=\frac{c}{m+c}\,e^{-mL}.$$`,
      idea: String.raw`**The word.** Henry Colley March, a physician, proposed it in 1889 for ornament “derived from structure”, beside zoomorphs (from animals) and phyllomorphs (from plants). One example is a rock tomb at Antiphellus in Lycia. Carved beam ends point to a storey inside that does not exist: “a skeuomorph, because it is functionless”. March also used the word more widely, for binding and basket patterns that were still useful. The two proofs are our stricter rule.

**The lost job.** Verre smiths of Adamawa, Nigeria, made double bells of iron, with welded sides. Brass ones are cast in one piece, yet keep the side seam, which has to be modelled on purpose. Chappel, Fardon and Piepel see no sharp line: some Verre brasses follow an older model closely, some loosely, some have none. On later brass hoes the copied haft fades to “scant or no remembrance”.

**The oldest find.** The chance above has two parts. Metal must leave no find during its head start: $e^{-mL}$. After that, clay must win the race: $c/(m+c)$. If metal was often melted down, $m$ is small and clay looks older.`,
      caption: String.raw`**Sort seven objects.** Read the record, look at the ringed detail, answer both questions, then take the next object. Switch the rule: March’s wide use lets in things that still work. Our own sorting is there to argue with. **Remove the detail.** Pull the ridge down to 0. The iron bell falls into two halves; the brass one does not notice. Now watch the plot of stiffness: even on brass the ridge adds some. **Which came first?** Metal is truly older by 100 years, yet clay often wins. Raise the metal finds, or the head start, and the error fades.`,
      scope: String.raw`**The word’s origin.** March also explained taste by the “training of the eye” of a race. That explanation has been given up; only the word is used here.

**The objects** are seven records of the Cleveland Museum of Art. Only the tureen names a maker, and that is a factory. The rings, and the reading of the flask’s edge as a seam, are ours. The Egyptian flask and egg were bought in Egypt for the museum before 1915, in the years of British occupation; the amulet came through a London dealer. No find places are given.

**The Verre brasses** are in collections made under colonial rule in the 1900s and 1910s, and again in the 1960s and 1970s. The authors say that the older versions were “probably” first.

**The bell** on this page is drawn, not measured. Its section is 90 mm wide. The forged joint is reckoned as overlap × weld quality × shear strength (0.58 of the tensile strength), an estimate. How a ridge changes the sound is left out.

**The finds** are a model with invented rates. Real finds cluster in graves and workshops.

**Disputes.** Vitruvius derived the marble triglyph from boards over beam ends, against others who saw windows. That is a story of origin, not an excavation. Vickers and Gill hold that Athenian painted pots copy silver and gold throughout. Susan Rotroff grants that some clay copies metal closely, but finds that “they push it too far”.`,
      viz: skeuomorphViz,
    },
    {
      num: '1.8', kind: 'Phenomenon', name: 'Why the label says “maker unknown”',
      deps: ['craft-1.1'], see: ['epi-6.2', 'ling-4.12'], tags: ['makers', 'museum records', 'missing data'], credit: 'records of the Met and the Cleveland Museum of Art; LaGamma, 2020',
      refs: ['Adamson, “Amateur”', `Adamson is Thinking Through Craft ${GUIDE}`, 'The Met Collection API: our random sample of 744 records, 24 December 2026 (metadata CC0)', 'Cleveland Museum of Art, Open Access records and department lists, 24 December 2026 (CC0)', 'A. LaGamma, Naming rights, Apollo, 5 December 2020', 'C. M. Topaz et al., Diversity of artists in major U.S. museums, PLOS ONE 14(3) (2019) e0212852'],
      links: { 'Met records': 'https://collectionapi.metmuseum.org/public/collection/v1/objects', 'Cleveland records': CMA, 'LaGamma (2020)': 'https://apollo-magazine.com/anonymity-attribution-historical-african-art/', 'Topaz et al. (2019)': 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0212852' },
      statement: String.raw`“Maker unknown” is a fact about the **record**, not about the object. A name reaches a label only if four links hold: someone **knew** it, someone **asked**, it was **written** down, and the museum’s field or the counting rule **has room** for it.

So a share of named makers depends on the rule and on what was collected. It does not measure how many makers were known in their own place. And those who drop out are not a fair sample. If a share $f$ of the makers are women, and names are recorded for a share $w$ of the women and $m$ of the men, the list of names shows

$$s=\frac{f\,w}{f\,w+(1-f)\,m}$$

women. This equals $f$ only if $w=m$ (or if there is one group only).`,
      idea: String.raw`**The rule.** We drew 744 records of the Met at random. The artist field is filled in 440 of them, 59.1%. But 31 of those say “Unknown” or “Anonymous”, or carry a scholars’ label such as “Wedding Painter”; 96 name a firm, 13 a publisher, author or sitter, 13 a person without dates. Only 287, or 38.6%, name a person with dates.

**What was collected.** Prints, drawings and photographs often carry a name. Without them the 38.6% fall to 19.8%. The one dated name in the Egyptian department belongs to a copyist of 1922–23.

**Time.** In Cleveland’s African department 14 of 480 records dated before 1950 name a person, and 30 of 36 later ones. (Two more early ones carry only a scholars’ label, such as “Totokro Master”.) Age is one cause. It is not the only one: Olowe of Ise was alive when the palace doors of Ikere were shown in London in 1924 without a name. Praise poetry had kept it at home.

**The list.** Topaz and others found 12.6% women among the identifiable artists of 18 US museums. If women were named half as often as men, 22.4% women among all makers would give the same list; at about one seventh, half would.`,
      caption: String.raw`**Count the names.** Group the records by department, material or date. Then switch the four rules on, one after another: the total climbs from 38.6% to 59.1% while the records stay the same. Leave out prints, drawings and photographs and look again. **Who drops out?** Half of the makers are women, but few of their names are written down; read the share on the list. Set both recording shares equal and the list becomes true. Any point of the blue curve gives the same list. **Five records.** Decide where each name was lost, if it was, then compare with the evidence.`,
      scope: String.raw`**The Met sample.** We asked for 800 of 504,020 object numbers; 744 answered and 56 were refused. Several departments have fewer than 30 records, so their shares are rough: 0 of 19 is still compatible with about 17%. We sorted the names ourselves; a few cases, such as initials or fashion houses, could go elsewhere. The first material in the record decides the group.

**Women.** The Met’s gender field says “Female” or nothing. Nothing does not mean male, so we compute no share of women from it. In the Topaz study, crowd workers inferred gender from public information, and works without an identifiable artist were left out from the start. The page’s 50%, 50% and 10% are invented. Two groups are a simplification.

**Causes.** A blank does not prove that a collector was careless. LaGamma argues that Western collectors made little effort to record African makers. They also describe Luba court settings in which the sculptor’s own part was not stressed, and a “Buli Master” who turned out to be a workshop. Many of these collections were formed under colonial rule. Where a record gives no reason, we give none.

**Living makers.** Timbisha Shoshone weavers and the potters of the Cameroon Grassfields work today.`,
      viz: makerViz,
    },
    {
      num: '1.9', kind: 'Paper', name: 'The Textility of Making',
      paper: { authors: 'Tim Ingold', year: 2010, title: 'The textility of making', venue: 'Cambridge Journal of Economics 34 (1): 91–102', doi: '10.1093/cje/bep042' }, introduces: [],
      deps: ['craft-1.3', 'craft-1.5'], see: ['ctrl-1.1', 'ctrl-1.9'], tags: ['making', 'materials', 'design'], credit: 'Ingold, 2010',
      refs: ['T. Ingold, The textility of making, 2010 (abstract read; the article itself is closed and was not read)', 'T. Ingold, Bringing Things to Life, Realities Working Paper 15 (2010), pp. 2–12', 'E. Murphy, The complexity of making within disciplinary traditions, Archaeolog, 30 December 2010', 'L. W. Turner, The Basket Maker, ch. 1', 'FreeSewing, Simon shirt, sewing instructions'],
      links: { abstract: 'https://ideas.repec.org/a/oup/cambje/v34y2010i1p91-102.html', 'working paper (2010)': 'https://hummedia.manchester.ac.uk/schools/soss/morgancentre/research/wps/15-2010-07-realities-bringing-things-to-life.pdf', 'Murphy (2010)': 'https://archaeolog.stanford.edu/?p=315', Turner: 'https://www.gutenberg.org/ebooks/75361', 'shirt steps': 'https://freesewing.eu/docs/designs/simon/instructions/' },
      statement: String.raw`**The claim.** Making is often seen as a mind with a design forcing form on matter. Ingold argues against this. Forms arise “within fields of force and flows of material”; makers step in and follow them. Making should be read forwards, as improvisation, not backwards from the finished thing to a plan.

**A test of ours.** The stiffness of a round rod goes with the fourth power of its thickness $d$,
$$k\propto d^4.$$
So a rod 10% thicker is 1.46 times as stiff. If the same push goes to every rod, uneven rods drift apart; a maker who answers keeps them together.

**A limit.** One strand woven over one, under one locks every round only if the number of stakes $n$ is **odd**. That must be settled before the first round.`,
      idea: String.raw`**Where the claim is strong.** The drawing knows one rod, the heap holds many. Under a blind plan each rod’s error grows by the same amount every round. An answering hand sees the error and puts part of it right, so the error stops growing.

**Three ways, not two.** A maker who corrects *towards a drawing* still has a design in mind. That is feedback, and not yet Ingold’s point. The third maker on this page starts from the same planned push but never compares the size with the drawing; they only keep the rim even. The basket comes out even, but with rods unlike the plan’s its size drifts from the drawing.

**Where it strains.** With equal rods the plan is exact, and the looking hand only adds the errors of its eye. And parity cannot be improvised. The strand passes stake $s$ in round $r$ after $rn+s$ steps. It has changed sides since the round before exactly if $n$ is odd.

**In the workshop.** Elizabeth Murphy applied the paper to the Roman potteries of Sagalassos. On one jug a second disc of clay was laid under a base cut too shallow. Murphy reads this as a negotiation with the material that rules out a preconceived form. The disc came partly off in the kiln, and the jug was thrown away.`,
      caption: String.raw`**Plan or answer.** Compare the three makers on the same rods. Set the difference of the rods to 0: now the plan wins. Bring it back to 12, and make all rods 10% thicker than planned: keeping the rim even gives a good basket of the wrong size. Set that back to 0, let the rods differ by 20%, choose the second maker, and put the whole error right at once: the thinnest rod, the gold line, swings to and fro. **Odd or even.** Move from 17 stakes to 16 and nothing holds. Then try the two remedies, and try them on 17 as well. **Mark four crafts.** Read each step told twice and mark it. Tap a square or use the buttons.`,
      scope: String.raw`**What was read.** The abstract, and a working paper of the same year in which Ingold wants to “overthrow” the model of form and matter, not to balance it. The abstract’s own cases are carpentry and drawing. The basket is ours. The abstract also makes a historical claim, that ruled straight lines marked the turn from craft to technology; it is not tested here.

**The rods** are a model: 21 separate rods, a drawn flare of 2.5 mm a round, the planned push meant for the plan’s rod. All three makers start from that push, so with equal rods of the planned thickness, and no error of the eye, all three reach the drawn size exactly. The push stays between −2 and 4 times the planned one. In a real basket the weave ties neighbours together and evens out part of the difference. The fourth power holds for solid round rods of one material and equal free length. A maker can also sort the rods first, which is again a plan.

**The remedies.** Luther Turner describes a single strand that passes behind two stakes once in each course. With two strands in turn the count must be even.

**The marks.** The steps are shortened, and both tellings are ours, except Turner’s border and the shirt’s order. That many like pieces, a shirt pattern or a woven draft speak for plans is our argument, not Murphy’s. Murphy takes even the likeness of the pots as a sign of Ingold’s kind of making.`,
      viz: textilityViz,
    },
  ],
};
