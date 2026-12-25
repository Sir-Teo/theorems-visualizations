import { carrierViz, orderViz, testViz } from './ch01b.viz.js';

const COX = 'https://www.gutenberg.org/ebooks/38248', BINNS = 'https://www.gutenberg.org/ebooks/40411';

export default {
  collection: 'craft', chapter: 1,
  items: [
    {
      num: '1.4', kind: 'Method', name: 'Measuring without numbers: span, string and dividers',
      deps: ['craft-1.3'], see: ['nt-5.1'], tags: ['measuring', 'fit', 'body units'],
      refs: ['Hoadley (syllabus guide; not read for this page)', 'ANSUR II, 2012 survey of US Army personnel', 'Kaaronen and others, Science 380 (2023): only the university news and the HRAF record read', 'Monnier, Petit and Tardy 2016, pp. 1–5', 'Schaffer 2025, pp. 271–272', 'Vitruvius III.1, tr. Morgan'],
      links: { bodies: 'https://www.openlab.psu.edu/ansur2/', bodyUnits: 'https://www.helsinki.fi/en/news/culture/body-based-units-measure-are-surprisingly-diverse-and-fit-purpose', hypotheses: 'https://hraf.yale.edu/ehc/documents/1498', cubitRods: 'https://web.ujaen.es/investiga/egiptologia/journalarchitecture/downloads/JAEA1_Monnier_Petit_Tardy.pdf', ropes: 'https://archive.bridgesmathart.org/2025/bridges2025-271.pdf', vitruvius: 'https://www.gutenberg.org/ebooks/20239' },
      statement: String.raw`Two parts fit if both sizes come from the **same carrier**: one arm, one stick, one marked string, one pair of dividers, or the other part itself. No number and no unit is needed. The carrier must be used in the same way both times, and a joint that slides also needs a little room on purpose.
A **shared standard** is needed only when two makers work apart and nothing travels between them.
**Dividers** cut a length into $n$ equal parts by trial. Step it off $n$ times and look at the gap $g$ at the end. Close or open the dividers by one part in $m$ of that gap. The next gap is
$$g'=\Bigl(1-\frac nm\Bigr)\,g .$$
It is zero for $m=n$, and it shrinks from try to try exactly when $m>n/2$.`,
      idea: String.raw`Fit is about the *difference* of two sizes. Size is about the distance to a standard. A stick carries a size without naming it, so the difference is nearly zero whatever the size is.
In dividers, an error in one step is repeated $n$ times, so the end gap shows it enlarged. That is why the eye can correct what it could not see. If the eye takes a wrong share of the gap, the method still works, as long as the share is less than twice the right one.
Two equal ropes joined at their **middles** give a rectangle, at any angle. Each half is the same length, so the four ends lie on one circle, and every corner looks at a diameter. Schaffer reports, after Gerdes, that house plans in Mozambique are laid out in this way.
Body units are not a “primitive stage”. A study of 186 cultures found them widespread, and in use for centuries beside official standards. Khanty, Karelian and Sami ski makers fitted the length of the skis to the user’s own body.`,
      caption: String.raw`**Two makers, one box:** each uses their own forearm. Press “Two other makers” a few times and see how often the lid passes. Raise the mismatch you accept until it does. Then send a stick along: the lid fits, whatever the arms are. Try the rod as well: now the size no longer depends on anyone here. **Dividers:** add corrections one by one. Then correct by one part in 3 of the gap, in 2, and in 6, with six parts wanted. **Two ropes:** open and close the ropes and watch the corners stay at 90°. Then move one knot, or lengthen one rope, and try again.`,
      scope: String.raw`**The arms** are forearm and hand, from elbow to fingertip, of 4,082 men and 1,986 women in the US Army in 2012. Soldiers are selected; they are not “people in general”. In all pairs of two men, or of two women, the median difference is 22 mm; for a man and a woman it is 41 mm. We ship only our own summaries, no person’s row. A **hand span**, thumb to little finger, is not in this survey, so the page uses the cubit. “Vaaksa”, the Finnish hand span, is one of the units named by the authors.
**The palm** is set to 1/5.45 of the cubit for both makers, the mean for the men. Real hands vary. Vitruvius gives six palms to the cubit; only about 2% of these men and 9% of these women reach six. Such rules are agreements for counting, not anatomy.
**The rod** is 24 fingers, 448.3 mm, taken from accurately made Egyptian ceremonial rods of 0.523 m with 28 fingers. We use it only as an example of a standard.
**Left out:** strings stretch, knots use up length (so mark a string after knotting), wood moves with the weather, and every mark has a width. The page draws none of these.
**A story to drop:** the tale that Egyptian builders used a rope loop with sides 3, 4 and 5 is called unfounded by Schaffer. The loop itself does work, since $9+16=25$, and other uses of ropes in Egypt are recorded.`,
      viz: carrierViz,
    },
    {
      num: '1.5', kind: 'Method', name: 'The order of work and the point of no return',
      deps: ['craft-1.2'], see: ['algo-8.14'], tags: ['planning', 'clay', 'sewing', 'wood'],
      refs: ['Binns 1910, on cups and handles', 'Cox, Pottery, on drying, pressing and slip', 'Wood Handbook 2021, Table 4-3', 'Sortwell, Technologic Paper 227, Table 1', 'FreeSewing, Simon shirt, steps 1–22'],
      links: { binns: BINNS, cox: COX, wood: 'https://research.fs.usda.gov/download/treesearch/62200.pdf', clays: 'https://nvlpubs.nist.gov/nistpubs/nbstechnologic/nbstechnologicpaperT227.pdf', shirt: 'https://freesewing.eu/docs/designs/simon/instructions/' },
      statement: String.raw`The steps of a job form a **partial order**. “A before B” holds if B needs the state that A leaves, or if doing B first closes the way to A or makes it harder. Steps with no chain of such arrows between them may change places. So there is seldom one right order, but there are far fewer than all.
A **point of no return** for a mistake is the last moment at which it can be undone without losing material. It belongs to the material: clay before and after the fire, cloth before and after the cut.
Parts joined while they still shrink need a third check. If the added part shrinks by $s_1$ and its place by $s_2$ (as shares of a length $L$), they end up
$$\Delta=L\,(s_1-s_2)$$
apart. For a handle, $\Delta$ should be near zero.`,
      idea: String.raw`Many arrows come from *reach*: a flat piece is easier to sew than a tube, so the Simon shirt pattern sets the sleeves while the shirt still lies open, and only then closes side and sleeve in one seam. Others come from *state*: Binns wants cup and handle of the same moisture, leather hard by choice.
The price of a mistake does not grow evenly with the work done. A faulty dry pot can go back into the bin and become clay again. “Once fired,” Cox writes, “it is likely to remain an irremediable eyesore.” So checks belong just before the jumps.
The same law can be put to use. If the rung of a chair is drier than the leg, the leg shrinks on to it and the joint tightens. White oak shrinks by 10.5% along the growth rings, from green to fully dry. A 25 mm rung end made at 28% moisture loses 1.5 mm by the time it reaches 12%.`,
      caption: String.raw`**Find an order:** the red arrow runs backwards. Move the chosen step, or drag it by its dot, until no arrow is red. Then look for two neighbours with no arrow between them and swap them: the order still works. Shuffle, or take the shirt, which leaves far more freedom. **The last moment:** choose a mistake and guess when it can last be put right. Then move the moment you notice it, or click a row. Compare the shirt’s sleeves with the jug’s handle; for the chair, let the glue open again. **What still shrinks:** the damp handle on a dry jug ends too short. Bring both to the same value. Then take the rung, dry it to 5%, and set the leg to 18%.`,
      scope: String.raw`**The lists are ours**, simplified, and so are most of the prices, which are general workshop knowledge and not taken from a source. Other makers use other lists: some glaze raw clay and fire once, and some close a shirt’s sides first and set the sleeve into the ring. The numbers 7, 1,748 and 30 depend entirely on our arrows. Counting “steps to do again” treats a long step like a short one.
**Handles are disputed in the old manuals.** Cox reports that handles made in moulds are usually stuck on the dry body with slip, and that practised hands can do it. The same book says that body and addition should be “of the same consistency” and warns that work added to dry shapes is liable to crack. We found no measured crack rates, so the page shows the mismatch and not a chance of cracking.
**The shrinkage of the handle is set by you.** For comparison, 21 ball clays lost 26–33% of their wet volume in drying, which is about 9.5–12.5% in length if they shrink alike in all directions. Bodies mixed for throwing contain other materials and may shrink less.
**The oak** follows a straight line up to 28% moisture and is taken along the rings. Across them the figure is 5.6%, so real holes and rungs turn slightly oval. A tight joint also depends on how the grain is set, and a leg dried too fast can split; neither is in the model.`,
      viz: orderViz,
    },
    {
      num: '1.6', kind: 'Method', name: 'The test piece: change one thing at a time',
      deps: ['craft-1.5', 'stat-13.8'], see: ['causal-2.5'], tags: ['testing', 'glaze', 'experiment'],
      refs: ['Rhodes, on testing (syllabus guide; not read for this page)', 'Fisher 1926, pp. 511–512', 'Sortwell 1921, Technologic Paper 196, Table 2', 'Binns 1910, tests of clays'],
      links: { fisher: 'https://repository.rothamsted.ac.uk/id/eprint/20740/1/Fisher%20Arrangment%20of%20field%20experiments%20J%20Ministry%20%20of%20Agriculture%201926%20p%20503%20to%20513.pdf', glazes: 'https://nvlpubs.nist.gov/nistpubs/nbstechnologic/nbstechnologicpaperT196.pdf', binns: BINNS },
      statement: String.raw`If one thing is changed and all else is held, a difference beyond the usual scatter has **one** possible cause. If $k$ things are changed together, the causes may be any of
$$2^k-1$$
sets of them: 3 for two changes, 7 for three. So one change at a time is enough for a clear first answer. It is **not necessary**: a well-planned set of tiles can change several things and still tell them apart. And it can **miss** causes that work only together.
Two changes *act together* when the effect of one depends on the other. With results $T$ for neither, the first, the second, and both changes, that is
$$T_{12}-T_1-T_2+T_0\ne 0 .$$
Three tiles cannot show this. The fourth can.`,
      idea: String.raw`R. A. Fisher attacked the proverb behind this lesson’s name. Of the advice to ask Nature one question at a time, Fisher wrote in 1926: “The writer is convinced that this view is wholly mistaken.” Nature often answers one question only when another is asked with it.
A grid also uses each tile more than once. Take three causes with two levels each. In all 8 combinations, every tile helps to measure every effect. One change at a time would need 16 tiles for the same precision.
Real tiles show both sides. In 1921 H. H. Sortwell, of the US Bureau of Standards, published the softening temperatures of 50 porcelain glazes. Raising alumina from 1:10 to 1:4 of the silica lifts the temperature by 99 °C at 5 parts of silica, and by 161 °C at 9. “What does alumina do?” has no answer without “at how much silica?”`,
      caption: String.raw`**Find the cause:** a batch failed after five changes: clay, glaze, thickness of the coat, heat, and air in the kiln. Fire the tiles one by one and see which explanations drop out. For batch 1 the plain plan closes the case. Press “Another failed batch” and fire again: this time all single changes come out sound. Try the mixed plan. Or make your own. **Search one by one:** the glaze starts at 1,461 °C. Try every alumina share, then every silica, and repeat until neither helps; then fire all 35. Start elsewhere, or move on a tie, and compare. **Two causes together:** read the predicted fourth tile, then fire it. Look for silicas where the prediction holds.`,
      scope: String.raw`**The failed batches are invented.** They allow 25 explanations: one cause, two causes that are each enough, or two that act only together. The mixed plan separates these 25 in six tiles; we found it by a computer search. With three causes, or with tiles that fail by accident, six may not be enough. Six tiles without a repeat also leave the usual scatter unknown, so spend some tiles on repeats.
**A hidden second change:** if all tiles of A stand on the top shelf and all of B below, glaze and heat are mixed up, though the potter “changed one thing”. Binns puts pieces of one body in different places of the kiln and writes the place down. Repeats, and places drawn by lot, are the remedy.
**Sortwell’s tiles** are small test cones from one laboratory, all with 0.7 CaO and 0.3 K₂O; silica and alumina are counted in the same units (equivalents). The temperature is where the cone bends, not where a glaze is ready on a pot. This is not a recipe, and not safety advice. Repeats agreed within 5 °C, so 1,109 against 1,114 is no real winner. The map shows 35 of the 50 glazes. The lowest value lies at its edge, so less silica might go lower still.
**The trap is small.** The search can stop at 1,124 °C, 15 °C above the lowest tile, because two neighbours tie there. Move on the tie, and the search reaches the lowest tile from every start on this map.`,
      viz: testViz,
    },
  ],
};
