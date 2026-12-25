import { readingViz, fourWaysViz, riskViz } from './ch01.viz.js';

const CMA = 'https://openaccess-api.clevelandart.org/api/artworks/', WOOD = 'https://research.fs.usda.gov/download/treesearch/62200.pdf';

export default {
  collection: 'craft', chapter: 1,
  title: 'Thinking with materials',
  summary: String.raw`A made thing answers four questions: what is it made of, which tools shaped it, what did the hand decide, and what is it for? This chapter gives a vocabulary that works for a basket, a bowl and a door alike. It begins with the traces that making leaves and how far they can be trusted. It then looks at four ways to give form, at risk and guides, at measuring without numbers, at the order of work and at the test piece. It ends with borrowed details, with the makers whom museum labels do not name, and with the claim that makers follow their materials.`,
  items: [
    {
      num: '1.1', kind: 'Concept', name: 'Reading a made object: material, tool, hand, use',
      deps: [], tags: ['evidence', 'ceramics'],
      refs: ['Adamson, introduction (syllabus guide; not read for this page)', 'Caloi & Bernardini 2024, J. Archaeol. Sci. 169, 106025, sections 1–4', 'Ross & Fowler 2021, EXARC Journal 2021/3, introduction', 'Thér 2020 (not read; known through Ross & Fowler)', 'Cleveland Museum of Art, records 1989.1, 1956.225, 1920.2008 and 1992.356'],
      links: { trials: 'https://iris.unive.it/retrieve/b6a88fba-9edf-42d4-8cb4-edb6fdee5a92/Caloi_Bernardini_2024%20%281%29.pdf', traces: 'https://exarc.net/ark:/88735/10590', china: 'https://clevelandart.org/art/1989.1', iran: 'https://clevelandart.org/art/1956.225', egypt: 'https://clevelandart.org/art/1920.2008', japan: 'https://clevelandart.org/art/1992.356' },
      statement: String.raw`An object keeps **traces** of its material, of the tools, of the hand and of its use. A trace speaks about the making only through two questions: how often does this way of making leave it, and how often do *other* ways leave it too?
A trace can **rule out** a way of making in two cases only:
- the way cannot leave this trace, and the trace is there;
- the way must leave it, it would still be visible, and it is missing.

Everything else shifts the odds. If a share $a$ of thrown pots and a share $b$ of coiled pots show a trace, and $q$ is the chance of “thrown” before looking, then after seeing it
$$P(\text{thrown})=\frac{q\,a}{q\,a+(1-q)\,b}.$$`,
      idea: String.raw`Later work covers earlier work. A pot built from coils and then finished on the wheel gets the rings of the wheel, so the surface tells the last step best. The first steps may survive only inside the wall.
Ilaria Caloi and Federico Bernardini report trials of this kind. Sixty cups were made in four ways after Bronze Age cups from Crete, and twelve were scanned. Rings also appeared on cups that had been *pinched* and then turned. Thrown cups thinned evenly to a rim of 2–3 mm; hand-built ones stayed uneven, though the wheel had finished them. Of three scanned coiled cups, two still showed joints. In the third the wheel had wiped them out: a missing trace is weak evidence.
So the famous trace may be worth little and the dull one much. If rings show on 90% of thrown and 60% of coiled cups, seeing them lifts “thrown” only from 50% to 60%. If a joint shows on 2% and 50%, seeing one drops it to 4%.`,
      caption: String.raw`**Read a cup:** look at cup 1, turn it, and mark the rings and the missing dents. “Thrown” leads. Now cut it open: mark the joints and the uneven wall, and the lead passes to “coiled”. The price is a cut cup. Let the potter smooth the outside and those marks no longer count. Switch that off and read the other cups; on cups 7 and 8 four right marks still point the wrong way. **Weigh one trace:** press the three examples, then make both shares equal. **Four museum pots:** give a reading from the photographs first, then open the record.`,
      scope: String.raw`The eight cups are invented, and so are the shares behind the chances. In per cent, for thrown, pinched, coiled (all three finished on the wheel) and hand-coiled cups: rings 90, 60, 60, 0; dents 5, 80, 10, 30; joints 2, 2, 50, 60; even thinning 95, 20, 20, 20. All four ways start equal, and the traces are taken as independent within each way. With other numbers the odds change. By these numbers the likeliest way is right for 75% of cups when all four traces are read.
The trials were on one shape of cup; only three of each kind were scanned. Ross and Fowler, citing Thér, name both dangers: a trace that merely goes with a technique, and a trace that another technique can cause. The rule for ruling out is our wording.
The photographs and records are from The Cleveland Museum of Art (CC0), cropped and reduced by us; one side of a photograph is not the object in your hand. None of the four records names a maker. The Egyptian bowl was bought from a dealer in Luxor while Egypt was under British control, so its find place is uncertain. Seams, saw lines and wear are traces too; no trial of those was read for this page.`,
      viz: readingViz,
    },
    {
      num: '1.2', kind: 'Concept', name: 'Four ways to give form: take off, add, move, join',
      deps: ['craft-1.1'], tags: ['materials', 'waste'],
      refs: ['McCreight, “Shaping” (syllabus guide; not read for this page)', 'Semper 1860, Der Stil, vol. 1, pp. 9–12 (in German)', 'Cox, Pottery, on building with coils', 'Wood Handbook 2021, eq. 5–2 and Tables 5–3a, 5–7, 5–12'],
      links: { semper: 'https://digital.ub.uni-paderborn.de/download/pdf/6120612.pdf', cox: 'https://www.gutenberg.org/ebooks/38248', wood: WOOD },
      statement: String.raw`You can give form by **taking off** material, **adding** it, **moving** it without gain or loss, or **joining** finished pieces. Take one cup: outer radius $R$, height $H$, wall and floor $t$. It holds
$$V=\pi\left[R^2H-(R-t)^2(H-t)\right].$$
- Take off, from a round blank: the waste is $1-V/(\pi R^2H)$.
- Add: no waste, but every turn of the coil makes a seam.
- Move: a flat disc of the same thickness $t$ has the diameter
$$D=2\sqrt{V/(\pi t)}.$$
- Join $n$ flat staves: each long edge is bevelled by $180°/n$, and there are $n$ long joints.

With $R$ = 40, $H$ = 90 and $t$ = 4 mm, carving wastes 77%, coiling makes 1.05 m of seam, and the disc is 180 mm wide.`,
      idea: String.raw`Each way moves the difficulty to another place. Carving leaves no joint but pays in chips, and most of all for thin hollow things: a wall of 2 mm wastes 88% of the blank, a wall of 8 mm 58%. Coiling wastes nothing, yet each seam must be pressed tight; George Cox’s manual warns of trapped air that “may blow out on firing”. Moving keeps everything in one piece, but the edge of the disc has to shrink to less than half its length. Joining uses flat stock, and repeats every error: half a degree on both edges of 12 staves leaves the ring 12° open.
**Direction matters too.** Green beech is 17 times as strong along the grain as across it when pulled. A handle sawn from one board turns while the grain does not. If it turns through an angle $A$, some place lies at least $A/2$ off the grain, however the board is turned (for $A$ up to 180°). Bend the wood and the fibres follow. Glue $k$ short pieces and the worst angle falls to $A/(2k)$, at the price of $k-1$ joints.`,
      caption: String.raw`**One cup, four ways:** move the work on for each way in turn and compare the bars. Then thicken the wall: at 19 mm carving wastes less than joining 12 staves, so the order depends on the shape. Choose *join*, finish the work, and cut each edge 0.5° too flat. **Follow the grain:** a half-round handle sawn from a board: turn the board and try to get rid of the red. Now let the handle turn less, or bend it, or glue it from short pieces and count the joints you need.`,
      scope: String.raw`“Four ways” is a teaching scheme, not a law. Casting fits it badly, and many jobs mix the ways: a potter moves the clay up and then trims some off. Gottfried Semper’s four classes of 1860 are a different scheme. They sort mainly by the *material*: pliable and tough, soft and hardening, rod-shaped and elastic, dense and solid. Semper adds that the classes overlap and that metal takes part in all four.
The volumes are exact for the ideal shapes. Left out: saw cuts, trimmed rims, squeezed-out clay, metal that thins under the hammer, the groove for the floor and the hoops that a stave cup needs. For thick walls the disc is arithmetic only. The coil is taken 6 mm thicker than the wall; Cox asks for less than half an inch for small shapes. The staves stay flat, so that cup has $n$ sides; its floor is cut from the smallest rectangle of plank that holds it, with one side along the edge. No times are compared, because no measured times for the same cup were found.
The strength curve is the Wood Handbook’s formula with the values it gives for bending ($Q/P=0.1$, $n=1.5$); its table of tests lies up to 5 points above. The handle is judged by the grain alone, not by a full calculation of its load, and glue and damage from bending are left out.`,
      viz: fourWaysViz,
    },
    {
      num: '1.3', kind: 'Principle', name: 'Workmanship of risk and of certainty (Pye)',
      deps: ['craft-1.2'], tags: ['skill', 'tolerance'], credit: 'David Pye, 1968',
      refs: ['Pye, The Nature and Art of Workmanship (not read; quoted through Ross & Groves)', 'Adamson (syllabus guide; not read for this page)', 'Ross & Groves 2022, pp. 3–4, 11', 'Scripture & Lyman 1893, Studies from the Yale Psychological Laboratory 1, 92–96', 'Eerkens & Bettinger 2001, American Antiquity 66, 493–504'],
      links: { turner: 'https://repository.londonmet.ac.uk/8085/3/Ross%20%26%20Groves%20%282022%29%20Let%27s%20just%20see%20what%20happens.pdf', lines: 'https://archive.org/details/studiesfromyal1to5yaleuoft', sameness: 'https://jweerkens.faculty.ucdavis.edu/wp-content/uploads/sites/759/2022/10/aa2001.pdf' },
      statement: String.raw`David Pye’s question of 1968 is about the *result*, not about hand or machine: “Is the result predetermined and unalterable once production begins?” If yes, it is the **workmanship of certainty**. If the result can still be spoiled or changed while the work goes on, it is the **workmanship of risk**.
A guide moves work towards certainty. Write the error of piece $i$ as
$$e_i=b+\varepsilon_i,$$
where $b$ is shared by all pieces of one set-up and $\varepsilon_i$ is new each time, with mean 0 and spread $s$. Then the mean square error tends to
$$b^2+s^2.$$
A guide makes $s$ small. It does nothing about $b$: it repeats its own error.`,
      idea: String.raw`A slot or a mould makes the decisions before the work starts. The risk does not vanish; part of it moves to the making of the guide. If the guide is set as roughly as the hand works, the share of good pieces, averaged over many workshops, is hardly changed. But it comes as all or nothing: one shop gets a hundred good pieces, the next none. Setting the guide more carefully than the hand works is what pays.
The other price is freedom. A free hand can steer round a knot in the wood; a slot goes through it.
Is risk a property of the process? Pye puts it on the maker’s care and judgement, Wendy Ross and Mike Groves write, while later writers see it between maker, tool and material. The wood turner they followed uses seasoned wood because it is safer, and that “allows other risks to be taken”, such as thinner walls.
Hands can also be very even. Jelmer Eerkens and Robert Bettinger collected variations in size of 0.1% for machine-made things and 4% for pots by specialised potters in the Philippines, but 22% for stone points from the Great Basin.`,
      caption: String.raw`**Draw the line:** draw freehand from dot to dot, or let the model hand do it, and compare the width with that of ten boys in 1893. Then use the ruler and the slot. Stay with the slot and set the guide 1 mm wrong: the line stays even and is wrong all along. Put a knot in the way and try each again. **Make a hundred:** use the slot and press “Set the guide anew” several times: mostly nearly all or none are good. Then lower the spread in setting guides. **Place twelve tools:** the first order runs from hand to motor. Move the tools until your places fit what is fixed beforehand, or dispute our ticks.`,
      scope: String.raw`**Measured:** Edward Scripture and C. S. Lyman had ten boys, about 13 years old, draw lines between dots 100 mm apart. The greatest error, both sides together, averaged 1.80 mm for lines across the page, 1.98 down it, 2.45 at 45° and 2.93 at 325°. These are our means of the four conditions drawn in one go. No spread between the boys is printed, and there was no ruler. A mouse or finger on a screen is not a pencil.
**Model:** the drawn hand is a smooth random line with one constant fitted to the 1.80 mm. That gives a spread of 1.1 mm in the middle; a more jagged line of the same width would give 0.7 mm, so the slider lets you choose. The numbers for the guides are invented: a ruler leaves a quarter of the sway, on the free side only (so even a true ruler has a small mean error), and a slot has 0.1 mm of play each way.
**Judgement:** what each tool fixes is our first reading, and a changed set-up changes it, as with the plane on its shooting board. Counting fixed things is a rough measure. The scale is not from bad to good or from old to new. Eerkens and Bettinger explain high variation by makers who accept what is good enough, by several makers mixed, by classes lumped together and by stone being harder to control than clay, so it is no proof of poor skill.`,
      viz: riskViz,
    },
  ],
};
