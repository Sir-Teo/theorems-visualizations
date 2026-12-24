// Syllabus — Anatomy and Human Movement (curated course; see collection.js for references)
//
// Sources consulted (research pass, December 2026):
//   Textbooks and handbooks
//   - Betts et al., Anatomy and Physiology 2e (OpenStax, open textbook), cited by chapter; chapter subjects checked on
//     the chapter opening pages: https://openstax.org/books/anatomy-and-physiology-2e/pages/1-introduction
//   - Uchida & Delp, Biomechanics of Movement (MIT Press 2021), full table of contents:
//     https://urn.ub.unibe.ch/urn:ch:slsp:9780262044202:ihv:pdf
//   - Drake, Vogl & Mitchell, Gray’s Anatomy for Students 5e: order of the chapters (body, back, thorax, abdomen, pelvis
//     and perineum, lower limb, upper limb, head and neck) from the publisher’s page; cited by region:
//     https://shop.elsevier.com/books/grays-anatomy-for-students/drake/978-0323934237
//   - Bergman, Afifi & Miyauchi, Illustrated Encyclopedia of Human Anatomic Variation (open):
//     https://www.anatomyatlases.org/AnatomicVariants/AnatomyHP.shtml
//   University courses
//   - McGill ANAT 316 Clinical Human Visceral Anatomy (syllabus, winter 2024):
//     https://www.mcgill.ca/anatomy/files/anatomy/anat_316_course_syllabus_and_schedule_-_w2024.pdf
//   - Western University BME 9531 Biomechanics of Human Joint Motion (syllabus, 2019):
//     https://www.eng.uwo.ca/biomed/forms/bme9531-2019-Nik-Knowles.pdf
//   - Johns Hopkins 535.667 Biomechanics of Human Movement (course description):
//     https://ep.jhu.edu/courses/535667-biomechanics-of-human-movement/
//   Second pass (another editor), contents lists compared with the plan
//   - O’Rahilly and colleagues, Basic Human Anatomy (Dartmouth, open online; 53 chapters):
//     https://www.humananatomy.host.dartmouth.edu/BHA/public_html/index.html
//   - Neumann, Kinesiology of the Musculoskeletal System 4e (2024), chapter numbers from the publisher’s page:
//     https://shop.elsevier.com/books/neumann-s-kinesiology-of-the-musculoskeletal-system/neumann/978-0-323-71859-2
//   - Winter, Biomechanics and Motor Control of Human Movement (chapter titles from a library record; cited by title).
//   - Added from them: motion capture (5.7), eye muscles (8.11), cranial nerves (8.12), arterial detours (9.11), belly wall (10.4),
//     urinary tract and pelvic floor (10.5), lymph (10.6). Taken out: names after people as an item of its own (now in 1.7),
//     listening places on the chest (clinical reasoning), and the 2016 macaque paper as an item (now evidence inside 8.9).
//   Open data and public-domain works that lessons can use
//   - BodyParts3D meshes (doi:10.1093/nar/gkn613); the Visible Human Project, with the ethical question of anat-12.10:
//     https://www.nlm.nih.gov/research/visible/visible_human.html
//   - Gait: Fukuchi et al. 2018 (doi:10.7717/peerj.4640, CC BY), van der Zee et al. 2022
//     (doi:10.1038/s41597-022-01817-1), GaitRec (doi:10.1038/s41597-020-0481-z).
//   - Forces measured inside joint implants: https://orthoload.com/ (check the terms of use before copying data).
//   - Historical Anatomies on the Web (Vesalius, Kaitai shinsho, Persian sheets, Albinus, Braune):
//     https://www.nlm.nih.gov/exhibition/historicalanatomies/browse.html
//   - Body height by birth cohort, NCD-RisC: https://ncdrisc.org/data-downloads-height.html (doi:10.7554/elife.13410);
//     ANSUR II body measurements: https://www.openlab.psu.edu/ansur2/
//   Studies behind single lessons (all looked up in Crossref)
//   - 3.7 McCutchen 1959 (10.1038/1841284a0); 5.11 Hof et al. 2005 (10.1016/j.jbiomech.2004.03.025); 6.4 Kram et al. 1997
//     (10.1242/jeb.200.4.821); 6.9 Adolph et al. 2012 (10.1177/0956797612446346); 6.11 Kuo 2007 (10.1016/j.humov.2007.04.003);
//     7.6 Papadatou-Pastou et al. 2020 (10.1037/bul0000229); 8.9 Lieberman et al. 1969 (10.1126/science.164.3884.1185);
//     8.10 Barrett et al. 2019 (10.1177/1529100619832930); 10.3 Smith et al. 2009 (10.1111/j.1420-9101.2009.01809.x);
//     10.11 Washburn 1960 (10.1038/scientificamerican0960-62), Dunsworth et al. 2012 (10.1073/pnas.1205282109), Warrener et al.
//     2015 (10.1371/journal.pone.0118903), Betti & Manica 2018 (10.1098/rspb.2018.1807); 11.1 Thompson et al. 2001
//     (PMC2449224); 11.5 Zaidi et al. 2017 (10.1371/journal.pgen.1006616); 11.8 Gould 1978 (10.1126/science.347573), Lewis et al.
//     2011 (10.1371/journal.pbio.1001071), Weisberg & Paul 2016 (10.1371/journal.pbio.1002444); 11.9 Bose et al. 2011
//     (10.2105/ajph.2011.300275); 12.7 Halperin 2007 (10.1002/ca.20445); 12.9 Hildebrandt 2006 (10.1002/ca.20272) and 2013
//     (10.1002/ca.22195), Krebs et al. 2024 (10.1016/s0140-6736(24)02314-6); 12.10 Shupe et al. 2023 (10.1001/jama.2023.15132);
//     12.11 Louie & Wilkes 2018 (10.1016/j.socscimed.2018.02.023), Beresheim et al. 2024 (10.1002/ase.2432).
//     Second pass: 5.7 Leardini et al. 2005 on skin movement (10.1016/j.gaitpost.2004.05.002); 8.8 Bergevin et al. 2020
//     (10.7554/elife.50476); 8.9 Fitch et al. 2016 (10.1126/sciadv.1600723); 12.5 Shoja et al. 2010, “the bloodless heart”
//     (10.1016/j.ijcard.2009.10.042); 12.6 Ghosh 2015 (10.5115/acb.2015.48.3.153); 12.9 Czech et al. 2023, the Lancet Commission
//     on medicine, Nazism, and the Holocaust (10.1016/s0140-6736(23)01845-7).
//   History and ethics
//   - Persaud, Loukas & Tubbs, A History of Human Anatomy, 2nd ed. (record of a review: 10.3138/cbmh.35.2.perdicoyianni-paleologou).
//     No page or chapter numbers could be checked, so it is cited as a whole. The number of people in the Augusta bones (12.7) differs
//     between sources; quote it only from the excavation report.
//   - https://en.wikipedia.org/wiki/History_of_anatomy ; Cornwall et al. 2024 (item 12.14); Habicht et al. 2018 on the
//     sources of bodies worldwide (doi:10.1097/acm.0000000000002227); Shaw, Diogo & Winder 2020 on ancient Chinese
//     anatomy (doi:10.1002/ar.24503); Zarshenas et al. on Mansur ibn Ilyas (doi:10.1177/0967772013479474); whakanoa at Auckland:
//     https://www.auckland.ac.nz/en/news/2025/02/28/whakanoa-weaves-cultural-safety-into-medical-training.html ;
//     Silent Mentors in Taiwan and Malaysia: https://silentmentor.org/
// Papers: each DOI was looked up in Crossref; items without a DOI were checked in PubMed (Zajac, Hicks, Keith & Flack).
//   (Crossref dates Garcia 1856, volume 7; the paper was read in 1855.) An empty `introduces` means that the paper tested or
//   sharpened an older idea.
//   Library records: the Internet Archive (Borelli, Tawara, Duchenne, Vesalius) or the National Library of Medicine (Kaitai shinsho). The 1944 shoulder
//   paper is cited with the DOI of its 1996 reprint, because no DOI for the 1944 printing was found.
// Left out on purpose: pressure, flow, gas exchange and membrane physiology (→ physio, used in deps); images as physics
//   (→ imaging); vowels, formants and phonetics (→ ling, music); lists of every named structure (a lookup job, not a
//   lesson); bone density scans, mirrored organs, touch thresholds and identification by prints or gait (owned by neighbours
//   or cut to keep the plan short); surgery, disease and diagnosis (clinical reasoning), training and performance (sport), organ
//   development (genetics and development), animal form (zoology), brain function (→ neuro, psych). Human tissue
//   photographs are not needed for any lesson: drawings, meshes and measured numbers are enough.
export default {
  collection: 'anat',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Finding your way in a body',
      summary: String.raw`Anatomy starts with an agreement about words. Left and right, front and back, near and far only work once everybody imagines the body in the same pose. With that agreement we can cut the body into sections, group its parts by region or by system, and feel some of them through the skin. The chapter also asks where names come from, and who chose them.`,
      items: [
        { num: '1.1', kind: 'Definition', name: 'The anatomical position', deps: [], refs: ['OpenStax ch. 1'],
          pic: 'Two people describe the same bruise on a sleeping, a sitting and a head-down figure. The reader decides from each description where it is, and finds that the notes only agree after every figure is mentally put back into one standard pose.' },
        { num: '1.2', kind: 'Definition', name: 'Planes and directions of the body', deps: ['anat-1.1'], refs: ['OpenStax ch. 1'],
          pic: 'Move a treasure marker through an open 3D body model (BodyParts3D) using only words such as proximal, medial and deep. A computer guide follows only the words; the reader finds which phrases are ambiguous and repairs them.' },
        { num: '1.3', kind: 'Method', name: 'Reading a cross-section', deps: ['anat-1.2'], refs: ['Gray’s Students, The body'],
          pic: 'Slide a cutting plane along a simple 3D arm and guess the level from the flat slice. Turning the plane makes a round bone look oval, so the reader learns to tell the shape of a thing from the angle of the cut.' },
        { num: '1.4', kind: 'Concept', name: 'Two maps of one body: regions and systems', deps: ['anat-1.2'], refs: ['OpenStax ch. 1', 'Gray’s Students, The body'],
          pic: 'Sort thirty structures first by region and then by system. A question panel (“which parts lie under one bruise?”, “what fails when bone thins?”) shows which map answers which question faster.' },
        { num: '1.5', kind: 'Concept', name: 'Body cavities and their slippery linings', deps: ['anat-1.3'], refs: ['OpenStax ch. 1'],
          pic: 'Push a virtual fist into a closed soft balloon: the two layers it makes are the lining of heart, lung and gut. The reader thins the fluid film until the layers rub, then lets fluid collect and finds which organ is squeezed first.' },
        { num: '1.6', kind: 'Method', name: 'Surface anatomy: finding deep parts by touch', deps: ['anat-1.2'], refs: ['Gray’s Students, The body'],
          pic: 'Follow bony landmarks on your own hand, elbow and collarbone and mark them on an outline. Then set body shape and posture on a model and measure how far the skin mark drifts from the bone below it.' },
        { num: '1.7', kind: 'Concept', name: 'Where anatomical names come from, and whom they honour', deps: ['anat-1.2'], refs: ['OpenStax ch. 1'],
          pic: 'Split names in Latin, Arabic, Chinese, Japanese, Swahili and English into their pictures: a mouse for muscle, a key for the collarbone. Then swap parts named after people for their plain terms, plot who is honoured, and decide what to do when that person did harm.' },
        { num: '1.8', kind: 'Concept', name: 'Normal is a range, not a picture', deps: ['epi-1.3', 'anat-1.4'], refs: ['Bergman et al.'],
          pic: 'Draw one “textbook” aorta, then deal fifty cases from published frequencies of its branching. The reader sets a cut-off for calling something normal and finds that nearly everyone is unusual somewhere once many body parts are counted.' },
        { num: '1.9', kind: 'Concept', name: 'Skin: layers, stretch lines and surface area', deps: ['anat-1.2', 'mat-4.2'], refs: ['OpenStax ch. 5'],
          pic: 'Stretch a patch of skin along and across its collagen lines: the same round hole becomes a slit in a predictable direction. The reader turns a cut to make it gape least, and changes body size to see how area lags behind volume.' },
        { num: '1.10', kind: 'Paper', name: 'The Visible Human Project',
          paper: { authors: 'M. J. Ackerman', year: 1998, title: 'The Visible Human Project', venue: 'Proceedings of the IEEE 86 (3): 504–511', doi: '10.1109/5.662875' },
          introduces: [], deps: ['anat-1.3', 'imaging-3.13'], refs: [],
          pic: 'Compare slice spacings of 4 mm, 1 mm and 0.33 mm on an invented stack: the reader rebuilds a thin tube from the slices and finds the spacing at which it vanishes. A note leads to the question of consent in Chapter 12.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'Bone and skeleton',
      summary: String.raw`Bone is a living building material: stiff because of mineral, tough because of collagen, and always being taken down and rebuilt. Its shapes make sense when you load them. The chapter goes from tissue to whole skeleton, and from growing bones to old ones. It also shows how much, and how little, a skeleton can tell about a person.`,
      items: [
        { num: '2.1', kind: 'Concept', name: 'Counting bones: why 206 is a convention', deps: ['anat-1.8'], refs: ['OpenStax ch. 7', 'Bergman et al.'],
          pic: 'Count the bones of a newborn, a teenager and an adult on a diagram in which growth centres fuse over time. The total depends on when the reader stops the clock and on whether small extra bones in tendons are counted.' },
        { num: '2.2', kind: 'Concept', name: 'Bone as a composite of mineral and collagen', deps: ['mat-4.2', 'mat-5.4', 'anat-2.1', 'biochem-3.6'], refs: ['OpenStax ch. 6'], pic: 'Mix mineral and collagen with one slider and bend the sample until it breaks. Without mineral it folds like rubber, without collagen it snaps like chalk; the reader looks for the mix that takes the most energy to break.' },
        { num: '2.3', kind: 'Concept', name: 'Why limb bones are hollow tubes', deps: ['solid-6.6', 'solid-5.4', 'anat-2.2'], refs: ['OpenStax ch. 6'],
          pic: 'Move a fixed amount of bone outward from the axis and compare stiffness in bending, stiffness in twisting and the risk of local crumpling. The reader finds the wall thickness beyond which a wider bone gets worse again.' },
        { num: '2.4', kind: 'Concept', name: 'Spongy bone: struts, plates and density', deps: ['anat-2.2'], refs: ['OpenStax ch. 6'],
          pic: 'Delete struts from a lattice, either by thinning all of them or by cutting some. For the same loss of mass the reader compares the strength left and discovers why lost connections matter more than thin ones.' },
        { num: '2.5', kind: 'Hypothesis', name: 'Wolff’s law: bone follows its load (debated in detail)', deps: ['anat-2.4', 'solid-3.2'], refs: ['OpenStax ch. 6'],
          pic: 'Rotate the load on a virtual thigh-bone head and let a simple growth rule add and remove struts. The reader compares the result with the stress lines and with a real drawing, and lists where the neat nineteenth-century “law” fails.' },
        { num: '2.6', kind: 'Phenomenon', name: 'Remodelling: bone is taken down and rebuilt', deps: ['anat-2.2', 'physio-9.10'], refs: ['OpenStax ch. 6'],
          pic: 'Set how fast bone-removing cells dig and how fast bone-building cells refill. A small mismatch, hardly visible in one cycle, is run for forty years; the reader finds which setting speeds up loss when turnover itself increases.' },
        { num: '2.7', kind: 'Phenomenon', name: 'Growth plates: how bones get longer', deps: ['anat-2.1'], refs: ['OpenStax ch. 6'],
          pic: 'Put two metal beads in a growing bone, as Stephen Hales did with holes in a chicken bone, and predict which distances will grow. Only markers on both sides of a plate move apart; closing one half of a plate makes the bone bend.' },
        { num: '2.8', kind: 'Method', name: 'Estimating age from a skeleton', deps: ['anat-2.7', 'psych-12.15'], refs: ['OpenStax ch. 8'],
          pic: 'Estimate the age of invented skeletons from tooth growth, plate closure and wear of the pubic joint. The reader plots estimate against true age and sees narrow errors in children, wide ones in adults, and old people judged too young.' },
        { num: '2.9', kind: 'Concept', name: 'The skull as a set of plates with seams', deps: ['anat-2.7'], refs: ['OpenStax ch. 7'],
          pic: 'Let a brain grow inside a simple skull and close one seam early. The skull keeps growing where it still can; the reader matches the odd shapes to the closed seam and tests why seams are poor clocks for adult age.' },
        { num: '2.10', kind: 'Concept', name: 'The spine: one plan, twenty-four variations', deps: ['anat-2.1'], refs: ['OpenStax ch. 7', 'Gray’s Students, Back'],
          pic: 'Place loose vertebrae in order by looking at rib facets, spine shape and body size. A few invented cases have an extra or missing one, so the reader must decide whether to count from the top or the bottom.' },
        { num: '2.11', kind: 'Paper', name: 'Bone “mass” and the “mechanostat”: a proposal',
          paper: { authors: 'H. M. Frost', year: 1987, title: 'Bone “mass” and the “mechanostat”: A proposal', venue: 'The Anatomical Record 219 (1): 1–9', doi: '10.1002/ar.1092190104' },
          introduces: [], deps: ['anat-2.6', 'physio-1.1'], refs: [],
          pic: 'Treat bone as a thermostat with strain set points. The reader sends a virtual person to bed rest, to space and to weight training, and moves the set points to see whether a hormone and a dumbbell can have the same effect.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Joints',
      summary: String.raw`A joint is a bargain between moving and staying put. The shape of the ends, the ligaments and the muscles all decide which movements are free and which are blocked. Real joints also roll, slide and twist at the same time, so a simple hinge is often the wrong picture. The chapter measures joints and asks what keeps them slippery for a lifetime.`,
      items: [
        { num: '3.1', kind: 'Concept', name: 'Three ways to join bones', deps: ['anat-2.1'], refs: ['OpenStax ch. 9'],
          pic: 'Join two blocks with fibre, cartilage or a fluid-filled capsule and pull, twist and shake them. The reader sorts skull seams, tooth sockets, spinal discs and the knee by how much they move and what that costs in stability.' },
        { num: '3.2', kind: 'Concept', name: 'Joint shapes and their degrees of freedom', deps: ['robot-1.1', 'anat-3.1'], refs: ['OpenStax ch. 9', 'Uchida & Delp ch. 7'],
          pic: 'Swap hinge, pivot, saddle and ball surfaces into an arm and count the independent movements left at the fingertip. The reader tries to build an arm that can reach every pose with the fewest joints.' },
        { num: '3.3', kind: 'Method', name: 'Measuring joint angles and range of motion', deps: ['anat-1.2', 'anat-3.2', 'epi-2.9'], refs: ['OpenStax ch. 9', 'Uchida & Delp ch. 7'],
          pic: 'Place a virtual goniometer on photos of a bent elbow, twice, a day apart. The spread between readings tells the reader how large a change must be before it counts as a real gain in movement.' },
        { num: '3.4', kind: 'Phenomenon', name: 'Rolling, sliding and the moving centre of a joint', deps: ['anat-3.2', 'mech-9.4'], refs: ['Neumann ch. 2', 'Neumann ch. 13'],
          pic: 'Bend a flat model of the knee. With rolling only, the thigh bone falls off the shin; with sliding only, it jams. The reader mixes the two and traces how the turning centre wanders.' },
        { num: '3.5', kind: 'Concept', name: 'Ligaments: slack, then suddenly stiff', deps: ['mat-4.2', 'anat-3.4'], refs: ['OpenStax ch. 9', 'Neumann ch. 2'],
          pic: 'Pull a bundle of wavy fibres and watch them straighten one after another: the curve starts flat and turns steep. The reader sets the slack length so that a joint moves freely and still stops in time.' },
        { num: '3.6', kind: 'Model', name: 'The knee as a four-bar linkage', deps: ['anat-3.4', 'anat-3.5', 'robot-1.2'], refs: ['Neumann ch. 13'],
          pic: 'Drag the attachment points of the two crossed ligaments and bend the knee. The reader finds how a few millimetres change the path, then turns on ligament stretch and the twist of a real knee and marks where the flat model, now seen as only a first sketch, fails.' },
        { num: '3.7', kind: 'Phenomenon', name: 'Cartilage: a wet sponge that carries load', deps: ['fluid-7.10', 'fluid-7.8', 'anat-3.1'], refs: ['OpenStax ch. 9'],
          pic: 'Load a porous layer quickly, slowly and in steps. At first the trapped water carries the load and friction stays low; as it leaks out friction climbs. The reader looks for a rhythm of rest that keeps the joint slippery.' },
        { num: '3.8', kind: 'Concept', name: 'Hip and shoulder: stability against reach', deps: ['anat-3.2', 'anat-3.5'], refs: ['Neumann ch. 5', 'Neumann ch. 12'],
          pic: 'Deepen or flatten the socket and push the ball until it slips out. The reader draws the trade-off curve between reach and escape force, places hip and shoulder on it, and then adds muscles that press the ball into place.' },
        { num: '3.9', kind: 'Concept', name: 'Spinal discs and coupled movement of the back', deps: ['anat-2.10', 'anat-3.1'], refs: ['Neumann ch. 9', 'Gray’s Students, Back'],
          pic: 'Bend a stack of discs and blocks forward, sideways and round. Facet angles decide which twist comes for free; the reader matches neck, chest and low-back segments to the movement each one allows.' },
        { num: '3.10', kind: 'Paper', name: 'Observations on the function of the shoulder joint',
          paper: { authors: 'V. T. Inman, J. B. deC. M. Saunders and L. C. Abbott', year: 1944, title: 'Observations on the function of the shoulder joint', venue: 'Journal of Bone and Joint Surgery 26: 1–30; reprinted in Clinical Orthopaedics and Related Research 330 (1996): 3–12', doi: '10.1097/00003086-199609000-00002' },
          introduces: [], deps: ['anat-3.3', 'anat-3.8'], refs: [],
          pic: 'Raise a virtual arm and share the angle between arm bone and shoulder blade. The reader tests the famous two-to-one ratio against the start, middle and end of the lift, and freezes the shoulder blade to see how far the arm still goes.' },
        { num: '3.11', kind: 'Paper', name: 'The lubrication of animal joints',
          paper: { authors: 'John Charnley', year: 1960, title: 'The Lubrication of Animal Joints in Relation to Surgical Reconstruction by Arthroplasty', venue: 'Annals of the Rheumatic Diseases 19 (1): 10–19', doi: '10.1136/ard.19.1.10' },
          introduces: [], deps: ['anat-3.7', 'mech-1.15'], refs: [],
          pic: 'Let a pendulum swing on a joint and read friction from how the swings die away: equal steps mean dry rubbing, equal ratios mean a fluid film. The reader classifies several traces and picks materials for an artificial hip.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'Muscles and tendons',
      summary: String.raw`Muscles only pull, and they pull hardest at a middle length and at low speed. How the fibres are arranged matters as much as how many there are: long fibres give speed and range, many short ones give force. Tendons are not just ropes but springs. Together they explain why muscles come in pairs, why some cross two joints, and why one signal on the skin cannot say how strong a pull is.`,
      items: [
        { num: '4.1', kind: 'Concept', name: 'Muscles only pull: agonists and antagonists', deps: ['anat-3.2', 'mech-2.8'], refs: ['OpenStax ch. 11'],
          pic: 'Attach strings to a jointed arm and try to make it bend, straighten and hold still in a wind. The reader finds the smallest number of pulls that controls one joint, and what pulling on both sides at once is good for.' },
        { num: '4.2', kind: 'Method', name: 'What does this muscle do? Origin, insertion, line', deps: ['anat-4.1', 'anat-1.2'], refs: ['OpenStax ch. 11', 'Gray’s Students, Upper limb'],
          pic: 'Draw a muscle between two points on a 3D skeleton, predict its action, and then move the joint. Some muscles change their job with the pose; the reader finds a pose in which a hip bender becomes a hip straightener.' },
        { num: '4.3', kind: 'Concept', name: 'Fibre length, slant and physiological cross-section', deps: ['physio-2.4', 'anat-4.1'], refs: ['Uchida & Delp ch. 5'],
          pic: 'Pack the same volume of muscle as a long strap or as a feather with short slanted fibres. Force and shortening distance trade against each other, and too steep a slant wastes the pull; the reader designs one muscle for posture and one for a kick.' },
        { num: '4.4', kind: 'Concept', name: 'The motor unit and its scattered fibres', deps: ['physio-2.8', 'anat-4.3'], refs: ['OpenStax ch. 10', 'Uchida & Delp ch. 4'],
          pic: 'Colour the fibres of each nerve cell in a muscle slice, a few per cell in an eye muscle and many in a thigh. Remove nerve cells and let neighbours adopt the orphaned fibres: strength returns, but fine control does not.' },
        { num: '4.5', kind: 'Method', name: 'Electromyography: what the skin signal can tell', deps: ['anat-4.4'], refs: ['Uchida & Delp ch. 4'],
          pic: 'Add up the small signals of many motor units under a movable electrode. The reader changes fat thickness, distance and a noisy neighbour, and finds pairs of recordings that look equal although the forces are not.' },
        { num: '4.6', kind: 'Concept', name: 'Tendons as springs', deps: ['mech-4.1', 'anat-4.3'], refs: ['Uchida & Delp ch. 5'],
          pic: 'Hop with a stiff, a soft and a middling tendon. The reader reads off how much energy comes back each time, how little the muscle fibres then shorten, and at which rhythm hopping is cheapest.' },
        { num: '4.7', kind: 'Model', name: 'The Hill-type model of muscle with tendon', deps: ['physio-2.5', 'physio-2.4', 'anat-4.6', 'anat-4.3'], refs: ['Uchida & Delp ch. 5'],
          pic: 'Set fibre length, tendon length, slant and activation and solve for the balance of forces. The same activation gives very different pulls; the reader fits the model to a strength curve and learns which setting the curve cannot fix.' },
        { num: '4.8', kind: 'Concept', name: 'Muscles that cross two joints', deps: ['anat-4.2', 'anat-4.7'], refs: ['Uchida & Delp ch. 6'],
          pic: 'Bend the hip and then try to straighten the knee of a leg model: the hamstrings run out of length. The reader finds poses where the muscle is too short to pull and poses where it is too long to let go.' },
        { num: '4.9', kind: 'Paradox', name: 'Lombard’s paradox: standing up from a chair', deps: ['anat-4.8'], refs: ['Uchida & Delp ch. 6'],
          pic: 'Front and back thigh muscles both pull although they oppose each other at hip and knee. The reader changes the lever length at each joint and finds the condition under which pulling with both still straightens the leg.' },
        { num: '4.10', kind: 'Paper', name: 'Muscle and tendon: properties, models, scaling',
          paper: { authors: 'F. E. Zajac', year: 1989, title: 'Muscle and tendon: properties, models, scaling, and application to biomechanics and motor control', venue: 'Critical Reviews in Biomedical Engineering 17 (4): 359–411', url: 'https://pubmed.ncbi.nlm.nih.gov/2676342/' },
          introduces: ['anat-4.7'], deps: ['anat-4.7'], refs: [],
          pic: 'Divide by fibre length, peak force and top speed until curves from very different muscles fall on one another. The reader then rebuilds a calf and a thigh muscle from one master curve and sees which ratio still sets them apart.' },
        { num: '4.11', kind: 'Paper', name: 'In vivo behaviour of human muscle tendon during walking',
          paper: { authors: 'T. Fukunaga, K. Kubo, Y. Kawakami, S. Fukashiro, H. Kanehisa and C. N. Maganaris', year: 2001, title: 'In vivo behaviour of human muscle tendon during walking', venue: 'Proceedings of the Royal Society B 268 (1464): 229–233', doi: '10.1098/rspb.2000.1361' },
          introduces: [], deps: ['anat-4.6', 'imaging-5.4'], refs: [],
          pic: 'Track two points on a schematic ultrasound film of the calf during a step. The whole unit lengthens while the fibres hardly do; the reader subtracts one from the other to reveal the tendon stretching and springing back.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Levers, loads and balance',
      summary: String.raw`Most muscles attach close to a joint, so they pull much harder than the load in the hand. That is the price of reach and speed. With simple statics we can estimate the hidden forces in the hip, elbow and spine, and with implants that measure force we can check the estimate. Standing still turns out to be a balancing act that never stops.`,
      items: [
        { num: '5.1', kind: 'Concept', name: 'Body levers: trading force for reach and speed', deps: ['tech-2.1', 'anat-4.2'], refs: ['Uchida & Delp ch. 6'],
          pic: 'Move the attachment of the elbow bender along the forearm and lift a cup. Force needed and hand speed change in opposite ways; the reader sorts neck, ankle and elbow into the three classes of lever and asks whether the classes explain anything.' },
        { num: '5.2', kind: 'Method', name: 'Moment arms from tendon travel', deps: ['anat-5.1', 'anat-3.3'], refs: ['Uchida & Delp ch. 6'],
          pic: 'Turn a joint in small steps and note how far the tendon slides: the slope is the lever length. The reader measures a pulley, a cam and a kneecap this way and finds the knee angle where the leverage is best.' },
        { num: '5.3', kind: 'Method', name: 'Joint reaction force from a free-body diagram', deps: ['arch-1.3', 'anat-5.1'], refs: ['Neumann ch. 4', 'Uchida & Delp ch. 9'],
          pic: 'Cut the arm free at the elbow and add arrows until it balances. The bone-on-bone force comes out many times larger than the weight held; leaving out one arrow makes the model fall, and the reader must find which.' },
        { num: '5.4', kind: 'Model', name: 'The hip on one leg, and which hand holds the cane', deps: ['anat-5.3', 'anat-3.8'], refs: ['Neumann ch. 12'],
          pic: 'Balance the pelvis on one hip and move a cane from side to side. A light push in the opposite hand removes far more hip load than the same push on the sore side; the reader also tries leaning the trunk and carrying a bag.' },
        { num: '5.5', kind: 'Model', name: 'Loads on the low back when lifting (rules contested)', deps: ['anat-5.3', 'anat-3.9'], refs: ['Neumann ch. 10'],
          pic: 'Lift a crate with a bent back or bent knees, close to the body or far away. The reader plots the load on the lowest disc for each lift and finds when distance and speed outweigh the famous posture rule, whose link to pain is disputed.' },
        { num: '5.6', kind: 'Method', name: 'Body segments: their mass, centre and inertia', deps: ['mech-2.3', 'mech-10.2'], refs: ['Winter, Anthropometry'],
          pic: 'Predict the centre of mass of a crouching, reaching or one-legged figure by adding up the segments. Switching between tables based on different groups of people shows how much the answer depends on who was measured.' },
        { num: '5.7', kind: 'Method', name: 'Motion capture: from skin markers to a moving skeleton', deps: ['geog-2.5', 'anat-1.6', 'anat-3.3'], refs: ['Uchida & Delp ch. 7', 'Winter, Kinematics'],
          pic: 'Place markers on a stick leg and aim two to six cameras at it. The reader hides a marker from one camera, lets the skin slide over the bone and sees a stiff thigh seem to change length, then chooses marker places that keep the knee angle honest.' },
        { num: '5.8', kind: 'Method', name: 'Inverse dynamics: from motion to joint moments', deps: ['anat-5.6', 'anat-5.7', 'robot-6.5', 'anat-5.3'], refs: ['Uchida & Delp ch. 8'],
          pic: 'Work up from the foot with real data from the open set of Fukuchi and colleagues. The reader adds a few millimetres of marker error or shifts the force plate and watches which joint suffers most.' },
        { num: '5.9', kind: 'Method', name: 'Too many muscles: sharing out the force', deps: ['opt-1.1', 'opt-1.9', 'anat-5.8'], refs: ['Uchida & Delp ch. 9'],
          pic: 'Three elbow muscles, one moment to produce: endless answers. The reader chooses what the body should save (force, stress, or stress cubed), compares each answer with muscle signals, and sees that no rule predicts pulling on both sides.' },
        { num: '5.10', kind: 'Phenomenon', name: 'Standing still is swaying', deps: ['anat-5.6', 'physio-1.2'], refs: ['Winter, Kinetics'],
          pic: 'Hold an upside-down pendulum up with a delayed ankle torque. The reader turns up delay and stiffness, watches the pressure point chase the centre of mass, and closes the eyes of the model to see the sway grow.' },
        { num: '5.11', kind: 'Concept', name: 'Base of support and the edge of a fall', deps: ['anat-5.10', 'mech-2.4'], refs: ['Hof et al. 2005'],
          pic: 'Push a standing figure and see whether it can recover without a step. The reader discovers that a body moving inwards may be safe outside its base while one moving outwards falls inside it, then adds a stick, a wide stance and icy ground.' },
        { num: '5.12', kind: 'Paper', name: 'De motu animalium',
          paper: { authors: 'Giovanni Alfonso Borelli', year: 1680, title: 'De motu animalium', venue: 'Rome: Angelo Bernabò, 2 parts, 1680–1681', url: 'https://archive.org/details/CAS028BorelliDeMotuAnimaliumParsPrima' },
          introduces: ['anat-5.1', 'anat-5.3'], deps: ['tech-2.1', 'mech-2.3'], refs: [],
          pic: 'Use one of Borelli’s own plates of a man carrying a load and compute the muscle pull with his numbers and with modern ones. The reader finds the assumption that made his estimate differ.' },
        { num: '5.13', kind: 'Paper', name: 'Hip contact forces and gait patterns from routine activities',
          paper: { authors: 'G. Bergmann, G. Deuretzbacher, M. Heller, F. Graichen, A. Rohlmann, J. Strauss and G. N. Duda', year: 2001, title: 'Hip contact forces and gait patterns from routine activities', venue: 'Journal of Biomechanics 34 (7): 859–871', doi: '10.1016/s0021-9290(01)00040-9' },
          introduces: [], deps: ['anat-5.4'], refs: [],
          pic: 'Rank walking, climbing stairs, standing on one leg and getting up from a chair by hip load, then compare with forces measured inside implants of four patients. The reader checks the simple cane model against them.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Walking and running',
      summary: String.raw`Walking is a controlled fall over a stiff leg; running is bouncing on a springy one. Two simple models, a pendulum and a spring, explain a surprising amount: why we change from one to the other, and why each speed has a price. Real people limp, push wheelchairs, use artificial legs and learn to walk by falling, and their movement deserves the same careful look.`,
      items: [
        { num: '6.1', kind: 'Concept', name: 'The gait cycle', deps: ['anat-3.3'], refs: ['Uchida & Delp ch. 2'],
          pic: 'Mark heel contact and toe-off on a public-domain sequence by Eadweard Muybridge and turn them into a bar diagram. The time with both feet down shrinks as speed rises; the reader finds the speed at which it disappears.' },
        { num: '6.2', kind: 'Method', name: 'Ground reaction forces: reading the M and the hump', deps: ['mech-2.4', 'anat-6.1'], refs: ['Uchida & Delp chs. 2–3'],
          pic: 'Walk, run and jump on a virtual force plate and match each trace to its movement. Integrating a trace gives the change in velocity; the reader spots the forged trace that breaks this rule.' },
        { num: '6.3', kind: 'Model', name: 'Walking as an inverted pendulum', deps: ['mech-3.1', 'anat-6.2'], refs: ['Uchida & Delp ch. 2'],
          pic: 'Vault the body over a stiff leg and swap height for speed. Making the step longer costs more at each landing; the reader finds the step length at which the total work is smallest.' },
        { num: '6.4', kind: 'Model', name: 'The Froude number: why small people run sooner', deps: ['anat-6.3'], refs: ['Uchida & Delp chs. 2–3'],
          pic: 'Send a toddler, a tall adult and an astronaut on the Moon up a slowly speeding treadmill. In metres per second they start to run at different speeds; in the scaled number they nearly agree. The reader tests where the fit breaks.' },
        { num: '6.5', kind: 'Phenomenon', name: 'The cost of a kilometre: walking against running', deps: ['anat-6.4', 'physio-9.13'], refs: ['Uchida & Delp ch. 2'],
          pic: 'Plot energy per kilometre against speed: walking gives a bowl, running nearly a flat line. The reader finds the best walking speed, the crossing point, and what a load, a slope or sand does to both.' },
        { num: '6.6', kind: 'Model', name: 'Running on a leg spring', deps: ['mech-4.1', 'anat-4.6', 'anat-6.2'], refs: ['Uchida & Delp ch. 3'],
          pic: 'Throw a mass on a spring at the ground with a chosen angle and stiffness. Most settings trip or fly off; the reader hunts for the small region of steady running and then moves to softer ground.' },
        { num: '6.7', kind: 'Concept', name: 'The foot: arch, windlass and rigid lever', deps: ['anat-3.5', 'anat-5.2'], refs: ['Neumann ch. 14'],
          pic: 'Bend the toes of a foot model up and see the band under the sole pull the arch higher. The reader cuts the band, flattens the arch and compares push-off; a panel warns that low arches are often painless and normal.' },
        { num: '6.8', kind: 'Phenomenon', name: 'Limping: reading an uneven gait', deps: ['anat-6.1', 'anat-5.4'], refs: ['Uchida & Delp ch. 2', 'Neumann ch. 15'],
          pic: 'Weaken one muscle or stiffen one joint of a stick figure and watch the trunk, hip and step times change. Given an unlabelled gait, the reader proposes a cause and tests it, using left and right traces from the open GaitRec data.' },
        { num: '6.9', kind: 'Phenomenon', name: 'Learning to walk by falling', deps: ['anat-5.11', 'anat-6.1'], refs: ['Adolph et al. 2012'],
          pic: 'Compare steps, distance and falls per hour of crawlers and new walkers, using published counts by Karen Adolph and colleagues. Per hour walkers fall more, per metre they do not; the reader decides which measure explains why babies switch.' },
        { num: '6.10', kind: 'Concept', name: 'Moving with wheels, crutches and artificial legs', deps: ['anat-6.5', 'anat-6.6', 'anat-5.1'], refs: ['Uchida & Delp ch. 1'],
          pic: 'Plan a route with a kerb, a ramp and a long flat road for a wheelchair, crutches, a prosthetic foot and walking. The reader changes push rhythm, spring and slope and finds that the “normal” gait is not always the best one.' },
        { num: '6.11', kind: 'Paper', name: 'The major determinants in normal and pathological gait',
          paper: { authors: 'J. B. deC. M. Saunders, V. T. Inman and H. D. Eberhart', year: 1953, title: 'The major determinants in normal and pathological gait', venue: 'The Journal of Bone & Joint Surgery 35 (3): 543–558', doi: '10.2106/00004623-195335030-00003' },
          introduces: [], deps: ['anat-6.1', 'anat-6.3'], refs: [],
          pic: 'Switch on the six joint movements one by one and watch the path of the body’s centre flatten. Then compare with the later test: forced flat walking costs more, not less, so the reader must decide which part of the old theory survives.' },
        { num: '6.12', kind: 'Paper', name: 'The mechanics of the foot: the plantar aponeurosis',
          paper: { authors: 'J. H. Hicks', year: 1954, title: 'The mechanics of the foot. II. The plantar aponeurosis and the arch', venue: 'Journal of Anatomy 88 (1): 25–30', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1244640/' },
          introduces: ['anat-6.7'], deps: ['anat-6.7'], refs: [],
          pic: 'Repeat the toe-lifting test on a drawing of the foot, with and without body weight, and measure arch height, heel turn and shin turn. The reader explains all three from one band wound round one drum.' },
        { num: '6.13', kind: 'Paper', name: 'Foot strike in habitually barefoot versus shod runners',
          paper: { authors: 'D. E. Lieberman, M. Venkadesan, W. A. Werbel, A. I. Daoud, S. D’Andrea, I. S. Davis, R. O. Mang’Eni and Y. Pitsiladis', year: 2010, title: 'Foot strike patterns and collision forces in habitually barefoot versus shod runners', venue: 'Nature 463 (7280): 531–535', doi: '10.1038/nature08723' },
          introduces: [], deps: ['anat-6.2', 'anat-6.7'], refs: [],
          pic: 'Land on the heel or the forefoot, change the effective mass that stops at once, and look for the sharp first peak. The reader then weighs a later study of Kenyan runners with mixed habits before saying anything about injury.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'The hand',
      summary: String.raw`The hand puts more than twenty joints under the control of muscles that mostly sit in the forearm. Long tendons, a web of small muscles and a thumb that can face the fingers make it both a clamp and a pen. The hand also feels, speaks and leaves prints. The chapter takes its mechanics apart and then looks at the many ways hands are used.`,
      items: [
        { num: '7.1', kind: 'Concept', name: 'Opposition: the thumb that turns', deps: ['anat-3.2'], refs: ['Neumann ch. 8'],
          pic: 'Shorten, lengthen or turn the thumb of a hand model and map which fingertips it can meet pad to pad. The reader finds that turning the thumb matters as much as its length, and compares the reach of a chimpanzee’s proportions.' },
        { num: '7.2', kind: 'Concept', name: 'Tendons through pulleys', deps: ['anat-5.2', 'anat-7.1'], refs: ['Neumann ch. 8'],
          pic: 'Bend a finger with its tendon held by small sheaths, then remove one sheath at a time. The tendon bows out and travel is wasted; the reader finds which two sheaths a climber can least afford to lose.' },
        { num: '7.3', kind: 'Phenomenon', name: 'Tenodesis: a wrist that closes the fingers', deps: ['anat-4.8', 'anat-7.2'], refs: ['Neumann ch. 7', 'Neumann ch. 8'],
          pic: 'Tilt a relaxed wrist up and down and the fingers close and open by themselves. The reader sets tendon lengths for a person with no finger muscles and tests which cups and cards the hand can then hold.' },
        { num: '7.4', kind: 'Concept', name: 'Grips: power, precision and their failures', deps: ['anat-7.1', 'robot-9.3'], refs: ['Neumann ch. 8'],
          pic: 'Hold a hammer, a key, chopsticks and a wet glass with grips chosen by the reader. Friction and the number of contacts decide when the object turns or slips, so the same thing needs a new grip when the task changes.' },
        { num: '7.5', kind: 'Method', name: 'Which nerve? Mapping the feeling in the hand', deps: ['anat-1.8', 'anat-1.6'], refs: ['Gray’s Students, Upper limb'],
          pic: 'Paint the numb area on an outline and name one of three nerves. Overlap and variation blur the edges, so the reader learns which small patch of skin and which simple movement are the safest test for each nerve.' },
        { num: '7.6', kind: 'Phenomenon', name: 'Handedness and its puzzling one in ten', deps: ['epi-1.3', 'epi-6.2'], refs: ['Papadatou-Pastou et al. 2020'],
          pic: 'Answer ten questions about which hand you use and move the line between left, mixed and right. The reader compares pooled figures from many countries and separates changing biology from schools that forced children to switch.' },
        { num: '7.7', kind: 'Concept', name: 'Hands that speak: joints and signs', deps: ['ling-10.8', 'anat-7.1', 'anat-7.2'], refs: ['Gray’s Students, Upper limb'],
          pic: 'Try to form a set of handshapes used in several sign languages and score each by the muscles that must work apart. The reader tests whether easy shapes are more common, and finds exceptions that habit and meaning explain better.' },
        { num: '7.8', kind: 'Paper', name: 'The prehensile movements of the human hand',
          paper: { authors: 'J. R. Napier', year: 1956, title: 'The prehensile movements of the human hand', venue: 'The Journal of Bone and Joint Surgery (British volume) 38-B (4): 902–913', doi: '10.1302/0301-620x.38b4.902' },
          introduces: ['anat-7.4'], deps: ['anat-7.4'], refs: [],
          pic: 'Sort forty everyday grips into power and precision, first by the shape of the object and then by what the person wants to do with it. The two sortings clash, which shows the reader why Napier chose the task.' },
        { num: '7.9', kind: 'Paper', name: 'Postural hand synergies for tool use',
          paper: { authors: 'M. Santello, M. Flanders and J. F. Soechting', year: 1998, title: 'Postural hand synergies for tool use', venue: 'The Journal of Neuroscience 18 (23): 10105–10115', doi: '10.1523/jneurosci.18-23-10105.1998' },
          introduces: [], deps: ['anat-7.4', 'nla-1.10'], refs: [],
          pic: 'Drive all finger joints with only two sliders and grasp a ball, a pen and a scissors handle. The reader adds sliders one by one and judges when the grip is good enough, and what the last small ones still contribute.' },
        { num: '7.10', kind: 'Paper', name: 'On the skin-furrows of the hand',
          paper: { authors: 'Henry Faulds', year: 1880, title: 'On the Skin-Furrows of the Hand', venue: 'Nature 22 (574): 605', doi: '10.1038/022605a0' },
          introduces: [], deps: ['anat-1.8'], refs: [],
          pic: 'Classify drawn ridge patterns as loops, whorls and arches and then match a smudged part of one. The reader raises the smudge until two people fit, and sees that “unique” and “never confused” are different claims.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Head, face and voice',
      summary: String.raw`The head packs senses, chewing, breathing, swallowing and speaking into a small space, and the paths cross. The voice begins when air sets two small folds of tissue swinging; muscles then change their length, tension and thickness. Faces and eyes move too, but what a smile or frown means is still argued about. The chapter follows air, food and sound through the same crossing.`,
      items: [
        { num: '8.1', kind: 'Concept', name: 'The jaw as a lever with two joints', deps: ['anat-5.3'], refs: ['Neumann ch. 11', 'Gray’s Students, Head and neck'],
          pic: 'Bite a nut with the front or the back teeth and shift the pull of the chewing muscles. The reader finds where the bite is strongest and how biting on one side can load the opposite jaw joint more.' },
        { num: '8.2', kind: 'Concept', name: 'Teeth: shape, wear and replacement', deps: ['anat-8.1'], refs: ['OpenStax ch. 23'],
          pic: 'Pair tooth shapes with foods in a cutting and crushing simulator. Then write the tooth formula of a child, an adult and an adult without wisdom teeth, and find why teeth that came in uneven sets can serve as a calendar.' },
        { num: '8.3', kind: 'Phenomenon', name: 'Swallowing: a crossing with traffic rules', deps: ['anat-1.3'], refs: ['OpenStax ch. 23', 'Gray’s Students, Head and neck'],
          pic: 'Time the lifting, closing and squeezing of the throat so that a mouthful goes down and no crumb enters the windpipe. The reader shifts one step by a tenth of a second, changes the thickness of the food, and sees where it goes wrong.' },
        { num: '8.4', kind: 'Concept', name: 'The larynx: cartilages that tilt and swing', deps: ['anat-3.2', 'anat-8.3'], refs: ['OpenStax ch. 22', 'Gray’s Students, Head and neck'],
          pic: 'Pull each small muscle of a larynx model and watch the folds open, close, stretch or thicken. The reader finds a recipe for a whisper, a breath and a high note, and then removes the nerve on one side.' },
        { num: '8.5', kind: 'Model', name: 'How vocal folds swing by themselves', deps: ['fluid-2.9', 'anat-8.4', 'ling-1.1'], refs: ['OpenStax ch. 22'],
          pic: 'Blow through a pair of springy masses. If they open and close as one flat plate the motion dies; if the lower edge leads, the air feeds the swing. The reader finds the lowest lung pressure that starts the voice.' },
        { num: '8.6', kind: 'Concept', name: 'Pitch: length, tension and mass of the folds', deps: ['music-2.1', 'anat-8.5'], refs: ['OpenStax ch. 22'],
          pic: 'Lengthen a string and its pitch falls; lengthen a vocal fold and the pitch rises. The reader solves the riddle by adding stiffness that grows with stretch, and moves a child’s voice through puberty by changing only size.' },
        { num: '8.7', kind: 'Phenomenon', name: 'Voice registers, breaks and yodels', deps: ['anat-8.6', 'anat-8.5', 'mech-4.16'], refs: ['OpenStax ch. 22'],
          pic: 'Slide pitch up and down with two layers of the fold that can swing together or apart. The jump comes at a different note going up and going down; the reader hides the break like a trained singer or shows it off like a yodeller.' },
        { num: '8.8', kind: 'Phenomenon', name: 'Two notes from one throat: overtone singing', deps: ['music-4.9', 'music-2.6', 'anat-8.6'], refs: ['Bergevin et al. 2020'],
          pic: 'Hold one low note and shape two resonances until a single overtone whistles above it, as singers in Tuva and Mongolia do. The reader plays a tune on the overtones and finds which notes of the scale cannot be reached.' },
        { num: '8.9', kind: 'Hypothesis', name: 'Is the low human larynx made for speech? (contested)', deps: ['ling-1.9', 'anat-8.3'], refs: ['Lieberman et al. 1969', 'Fitch et al. 2016'],
          pic: 'Raise and lower the larynx and move the tongue in a tube model, and shade the vowels it can reach with a human and with a macaque throat. The reader weighs the 1969 estimate, the wider one of 2016 and the low larynx of roaring deer, and says what is still open.' },
        { num: '8.10', kind: 'Hypothesis', name: 'Do faces show emotions in the same way? (contested)', deps: ['psych-11.2', 'psych-11.3', 'epi-2.9'], refs: ['Barrett et al. 2019'],
          pic: 'Move single face muscles and guess the feeling, with a list of words or without one, with the scene shown or hidden. Agreement changes with the setting; the reader decides how much of the “universal” result is the method.' },
        { num: '8.11', kind: 'Concept', name: 'Six muscles that aim an eye', deps: ['anat-4.2', 'anat-3.2'], refs: ['OpenStax ch. 11', 'Gray’s Students, Head and neck'],
          pic: 'Pull six cords on a ball, one of them running through a small pulley, and steer the gaze to a target. The reader finds that some cords change their job when the eye turns in, then weakens one and works out in which direction the world looks double.' },
        { num: '8.12', kind: 'Method', name: 'Twelve cranial nerves, tested one by one', deps: ['anat-8.11', 'anat-8.4', 'anat-7.5'], refs: ['OpenStax ch. 13', 'Gray’s Students, Head and neck'],
          pic: 'Choose small tests (smell, follow a finger, smile, shrug, swallow) for an invented person and close one hole in the skull base. The reader names the nerves that share the hole using as few tests as possible. A puzzle, not a tool for diagnosis.' },
        { num: '8.13', kind: 'Paper', name: 'Observations on the human voice',
          paper: { authors: 'Manuel Garcia', year: 1856, title: 'Observations on the human voice', venue: 'Proceedings of the Royal Society of London 7: 399–410', doi: '10.1098/rspl.1854.0094' },
          introduces: [], deps: ['anat-8.4', 'anat-8.7'], refs: [],
          pic: 'Hold two small mirrors in the right light to see the folds of a drawn throat, as the singing teacher Garcia did on himself. The reader sketches what can and cannot be seen, and why the eye alone cannot follow the swing.' },
        { num: '8.14', kind: 'Paper', name: 'Myoelastic-aerodynamic theory of voice production',
          paper: { authors: 'Janwillem van den Berg', year: 1958, title: 'Myoelastic-aerodynamic theory of voice production', venue: 'Journal of Speech and Hearing Research 1 (3): 227–244', doi: '10.1044/jshr.0103.227' },
          introduces: ['anat-8.5'], deps: ['anat-8.5'], refs: [],
          pic: 'Test two rival theories: one nerve pulse per swing, or air and elasticity alone. The reader predicts what happens in each case when air stops, when a nerve fires more slowly, and when an isolated larynx is blown.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Heart, vessels and lungs as structures',
      summary: String.raw`This chapter looks at the shapes behind blood flow and breathing. The heart is a twisted muscle with four doors and its own wiring; the lungs are a tree that branches until it has the surface of a large room. Flow, pressure and gases are treated in physiology. Here we ask how the parts are arranged, how they are held open, which vessels can stand in for one another, and what happens when the plan is different.`,
      items: [
        { num: '9.1', kind: 'Concept', name: 'Where the heart sits, and which side faces front', deps: ['anat-1.5', 'anat-1.3'], refs: ['OpenStax ch. 19', 'Gray’s Students, Thorax'],
          pic: 'Turn and tilt a heart in the chest until its shadow matches a front and a side outline. The reader finds that the “right heart” is mostly the front, and that a deep breath or a mirrored body moves every landmark.' },
        { num: '9.2', kind: 'Concept', name: 'Four chambers, two circuits', deps: ['physio-3.1', 'anat-9.1'], refs: ['OpenStax ch. 19'],
          pic: 'Lay the pipes between two pumps, lungs and body so that every drop passes both. The reader then crosses two pipes or opens a hole in the wall, and sees which mistakes still deliver oxygen.' },
        { num: '9.3', kind: 'Concept', name: 'Valves: doors with no muscles of their own', deps: ['anat-9.2', 'fluid-2.9'], refs: ['OpenStax ch. 19'],
          pic: 'Drive leaflets with pressure alone and shorten or cut the cords that hold them. The reader learns what the small muscles below the valve really do, and compares three leaflets with a two-leaflet variant that wears faster.' },
        { num: '9.4', kind: 'Phenomenon', name: 'The heart wall twists', deps: ['physio-3.4', 'anat-9.2'], refs: ['OpenStax ch. 19'],
          pic: 'Turn the fibre angle through the wall from one slant to the other and contract. With one direction only the chamber ejects little; crossed layers wring it like a cloth. A side panel presents the disputed idea of a single folded band.' },
        { num: '9.5', kind: 'Concept', name: 'The coronary arteries and who feeds what', deps: ['anat-9.1', 'anat-1.8', 'physio-4.3'], refs: ['OpenStax ch. 19', 'Bergman et al.'],
          pic: 'Block one point on a coronary tree and shade the muscle at risk. The same block does different damage in right-, left- and balanced-type hearts; the reader looks for the point with the worst outcome in each.' },
        { num: '9.6', kind: 'Concept', name: 'The conduction system: a delay by design', deps: ['physio-2.10', 'physio-3.9', 'anat-9.2'], refs: ['OpenStax ch. 19'],
          pic: 'Start the beat at any point and watch the wave cross the four chambers. Without the slow bridge upper and lower chambers squeeze together; the reader cuts branches and reads the changed beat.' },
        { num: '9.7', kind: 'Phenomenon', name: 'Before birth: three shortcuts that close', deps: ['anat-9.2', 'physio-6.7'], refs: ['OpenStax ch. 28', 'OpenStax ch. 20'],
          pic: 'Take the first breath: lung resistance falls, pressures swap, and two shortcuts shut. The reader closes them in the wrong order or leaves one open and follows the oxygen to head, legs and lungs.' },
        { num: '9.8', kind: 'Model', name: 'The airway tree: twenty-three splits', deps: ['physio-4.5', 'physio-5.5'], refs: ['OpenStax ch. 22'],
          pic: 'Choose how much narrower each branch is than its parent. A little too narrow and breathing is hard, too wide and air is wasted in the pipes; the reader finds where total area explodes and flow gives way to diffusion.' },
        { num: '9.9', kind: 'Concept', name: 'Lobes and segments: a lung in independent parts', deps: ['anat-9.8', 'anat-9.1'], refs: ['OpenStax ch. 22', 'Gray’s Students, Thorax'],
          pic: 'Drop a peanut into the windpipe of a standing, sitting and lying figure and guess where it lands. The straighter right branch wins often; the reader then removes one segment and checks what the neighbours can still do.' },
        { num: '9.10', kind: 'Concept', name: 'The breathing cage: ribs, diaphragm and pleura', deps: ['physio-5.1', 'anat-1.5', 'anat-3.2'], refs: ['OpenStax ch. 22', 'Neumann ch. 11'],
          pic: 'Raise ribs like bucket handles and pump handles, or flatten the diaphragm, and compare the volume gained. The reader lets air between the two linings and watches lung and chest wall part company.' },
        { num: '9.11', kind: 'Concept', name: 'Detours: arteries that meet again, and end arteries', deps: ['anat-1.8', 'physio-4.4', 'anat-9.5'], refs: ['OpenStax ch. 20', 'Gray’s Students, Head and neck'],
          pic: 'Block one of four arteries to the brain and watch the ring at its base send blood round. The reader removes a thread-thin link, as many healthy people have, tries the same block at the elbow and in a finger-like end artery, and ranks which places can spare a vessel.' },
        { num: '9.12', kind: 'Paper', name: 'Muscular connections between the divisions of the heart',
          paper: { authors: 'Arthur Keith and Martin Flack', year: 1907, title: 'The form and nature of the muscular connections between the primary divisions of the vertebrate heart', venue: 'Journal of Anatomy and Physiology 41 (3): 172–189', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC1289112/' },
          introduces: ['anat-9.6'], deps: ['anat-9.6'], refs: [],
          pic: 'Search drawn slices of a heart for the small knot that starts the beat, with Keith and Flack’s clues and with Sunao Tawara’s account of the bridge (Marburg, 1906). The reader tests each candidate by cooling it in a model.' },
        { num: '9.13', kind: 'Paper', name: 'Architecture of the human lung',
          paper: { authors: 'E. R. Weibel and D. M. Gomez', year: 1962, title: 'Architecture of the Human Lung', venue: 'Science 137 (3530): 577–585', doi: '10.1126/science.137.3530.577' },
          introduces: ['anat-9.8'], deps: ['anat-9.8', 'stat-8.3'], refs: [],
          pic: 'Estimate the number of air sacs by counting them in a few random squares of a thin slice. The reader corrects for size and shape, sees the error shrink with more squares, and compares the result with later counts.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Trunk, gut and nerves',
      summary: String.raw`Below the diaphragm the plan of the body is about packing, plumbing and wiring. Many metres of gut must fit without knotting, water and lymph must drain, nerves must reach from the spine to the toes, and the pelvis must serve walking, holding and birth. Some parts were left out of books for centuries. The chapter shows how to use maps of the trunk, and when to distrust them.`,
      items: [
        { num: '10.1', kind: 'Method', name: 'Nine regions of the belly, and why pain wanders', deps: ['anat-1.6', 'anat-1.4'], refs: ['OpenStax ch. 1', 'Gray’s Students, Abdomen'],
          pic: 'Place organs in a nine-field grid and then let the person stand, breathe in or carry a pregnancy. Pain from an organ can appear in a far field that shares its nerves; the reader maps organ and pain separately. Not a tool for diagnosis.' },
        { num: '10.2', kind: 'Concept', name: 'Packing the gut: turning, folding and fixing', deps: ['anat-1.5'], refs: ['OpenStax ch. 23', 'Gray’s Students, Abdomen'],
          pic: 'Pull a growing tube back into the belly with a quarter turn or three. Only one direction puts the parts in the usual places; the reader finds which layouts leave a narrow stalk that can twist.' },
        { num: '10.3', kind: 'Hypothesis', name: 'Is the appendix useless? (contested)', deps: ['anat-10.2', 'bioinf-5.1'], refs: ['Smith et al. 2009'],
          pic: 'Mark which mammals have an appendix on a family tree and count how often it must have come and gone. The reader weighs leftover, safe house for microbes and side effect, and says what evidence would settle it.' },
        { num: '10.4', kind: 'Concept', name: 'The belly wall: crossed layers and a weak gap', deps: ['anat-4.1', 'anat-10.2'], refs: ['OpenStax ch. 11', 'Gray’s Students, Abdomen'],
          pic: 'Lay three sheets of muscle at different slants and press from inside as in a cough. The reader looks for the layering that bulges least, then cuts the slanting canal of the groin through it and learns why three staggered openings are safer than three in line.' },
        { num: '10.5', kind: 'Concept', name: 'Kidneys, bladder and the floor that holds them', deps: ['physio-7.1', 'anat-1.5', 'anat-10.2'], refs: ['OpenStax ch. 25', 'Gray’s Students, Pelvis and perineum'],
          pic: 'Send urine from kidney to bladder in waves and let a small stone go down with it: it sticks at three narrow places. The reader then fills the bladder, coughs, and balances sphincter and pelvic floor so that nothing leaks, in bodies with a long and a short urethra.' },
        { num: '10.6', kind: 'Concept', name: 'Lymph: a one-way drain with two unequal halves', deps: ['physio-4.12', 'anat-9.3', 'anat-1.4'], refs: ['OpenStax ch. 21', 'Gray’s Students, Thorax'],
          pic: 'Put a drop of dye under the skin anywhere and predict its route through valves and nodes to a vein. Most of the body drains to the left, one quarter to the right; the reader removes the nodes of one armpit and searches for the ways round that remain.' },
        { num: '10.7', kind: 'Concept', name: 'Segments: how the spine wires the skin', deps: ['anat-2.10', 'anat-7.5'], refs: ['Gray’s Students, Back'],
          pic: 'Put the body on all fours and the odd stripes on arms and legs fall into order. The reader cuts one root and finds almost no numb skin because neighbours overlap, then cuts more until a gap appears.' },
        { num: '10.8', kind: 'Model', name: 'The brachial plexus as a railway junction', deps: ['anat-10.7', 'anat-7.5'], refs: ['Gray’s Students, Upper limb'],
          pic: 'Trace fibres from five roots through splits and joins to the arm nerves. Closing one track gives a pattern of weak movements; the reader works back from three weak movements to the single place that explains them all.' },
        { num: '10.9', kind: 'Phenomenon', name: 'A nerve that takes the long way round', deps: ['anat-8.4', 'anat-9.7'], refs: ['Gray’s Students, Head and neck'],
          pic: 'Let the neck grow while a nerve is hooked under a vessel near the heart. In a person it makes a small loop, in a giraffe one of metres; the reader tries to reroute it step by step without ever breaking the connection.' },
        { num: '10.10', kind: 'Concept', name: 'The pelvis: basin, bridge and passage', deps: ['anat-5.4', 'anat-2.1'], refs: ['OpenStax ch. 8', 'Gray’s Students, Pelvis and perineum'],
          pic: 'Change the width and depth of a pelvis and read three scores: load in the hip, support for the organs, room for a head. Overlapping invented measurements then show why the pelvis is the best single guide to the sex of an adult skeleton and still gets some people wrong.' },
        { num: '10.11', kind: 'Hypothesis', name: 'The obstetrical dilemma (contested)', deps: ['anat-10.10', 'anat-6.5', 'bighist-4.1'], refs: ['Dunsworth et al. 2012', 'Betti & Manica 2018'],
          pic: 'Turn a model head through birth canals of different shape and set the cost of wider hips to the old guess or to measured values. The reader compares Washburn’s idea with the energy limit of the mother and with regional variation.' },
        { num: '10.12', kind: 'Concept', name: 'Sex anatomy: one early plan, several outcomes', deps: ['anat-1.8', 'anat-10.10'], refs: ['OpenStax ch. 27', 'OpenStax ch. 28'],
          pic: 'Match the parts that grow from the same beginnings in different adult bodies, by position and nerve rather than by looks. The reader changes one signal at a time and finds outcomes between the two textbook pictures, described with respect.' },
        { num: '10.13', kind: 'Paper', name: 'Anatomy of the clitoris',
          paper: { authors: 'H. E. O’Connell, K. V. Sanjeevan and J. M. Hutson', year: 2005, title: 'Anatomy of the clitoris', venue: 'Journal of Urology 174 (4 Part 1): 1189–1195', doi: '10.1097/01.ju.0000173639.38898.cd' },
          introduces: [], deps: ['anat-10.12', 'anat-1.8'], refs: [],
          pic: 'Compare schematic outlines from several centuries of books and mark which parts are drawn, named or missing. The reader dates each omission and separates “not known” from “known and left out”.' },
        { num: '10.14', kind: 'Paper', name: 'An evidence-based approach to human dermatomes',
          paper: { authors: 'M. W. L. Lee, R. W. McPhee and M. D. Stringer', year: 2008, title: 'An evidence-based approach to human dermatomes', venue: 'Clinical Anatomy 21 (5): 363–373', doi: '10.1002/ca.20636' },
          introduces: [], deps: ['anat-10.7', 'epi-2.9'], refs: [],
          pic: 'Lay the famous textbook maps over one another and shade only the skin where all of them agree. The reader checks how few people stood behind some maps and draws a new one that leaves uncertain skin blank.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Bodies differ',
      summary: String.raw`No two bodies are built alike. Muscles are missing, arteries branch elsewhere, and size and shape change with age, food, climate and use. Most of this variation lies within groups, not between them. Measuring it is useful for chairs, seat belts and medicine, and the same measurements have also been used to rank people. The chapter teaches both the methods and the warning.`,
      items: [
        { num: '11.1', kind: 'Phenomenon', name: 'A muscle you may not have: palmaris longus', deps: ['anat-1.8', 'stat-8.7'], refs: ['Bergman et al.', 'Thompson et al. 2001'],
          pic: 'Touch thumb to little finger, bend the wrist and look for the middle cord on both arms. The reader compares published counts from several countries, adds their error bars, and asks how much the test itself changes the figure.' },
        { num: '11.2', kind: 'Concept', name: 'Growing is not enlarging', deps: ['anat-2.7', 'ecol-1.4'], refs: ['OpenStax ch. 28'],
          pic: 'Scale a newborn to adult height and it looks wrong. The reader gives head, trunk and legs their own growth curves until the figure fits, and uses this to spot adults painted as small children, or the other way round.' },
        { num: '11.3', kind: 'Phenomenon', name: 'The growth spurt, and what averages hide', deps: ['anat-11.2'], refs: ['OpenStax ch. 28'],
          pic: 'Average twenty children who shoot up at different ages and the spurt melts away. The reader lines the curves up by age at fastest growth instead, and learns to read a growth chart for one child and for a group.' },
        { num: '11.4', kind: 'Phenomenon', name: 'How body height changed in a century', deps: ['anat-11.3', 'anat-11.2'], refs: ['NCD-RisC 2016'],
          pic: 'Explore the open NCD-RisC estimates for people born from 1896 to 1996. The reader predicts which countries grew most, separates a rise in the whole curve from a change in the gap between women and men, and finds places where height stood still.' },
        { num: '11.5', kind: 'Hypothesis', name: 'Body shape and climate: how far does it hold?', deps: ['ecol-1.10', 'physio-9.14', 'anat-11.2'], refs: ['Zaidi et al. 2017'],
          pic: 'Plot limb proportion or nose width against temperature and fit a line. The reader then removes related populations, recent migrants and childhood diet, and watches how much of the neat rule survives.' },
        { num: '11.6', kind: 'Concept', name: 'Sex differences as overlapping curves', deps: ['psych-12.6', 'anat-10.10'], refs: ['ANSUR II data'],
          pic: 'Set the gap between two curves for grip, height or limb length and bet on the group of a random person. The reader scores the bets, sees when a clear average difference is a poor guide to one body, and removes body size to find how much of each gap is left.' },
        { num: '11.7', kind: 'Phenomenon', name: 'Ageing bodies: loss, use and spread', deps: ['anat-2.6', 'anat-4.4', 'anat-5.10'], refs: ['OpenStax ch. 6', 'OpenStax ch. 10'],
          pic: 'Compare a snapshot of different ages with the same people followed for years. The two disagree about how fast strength falls; the reader adds training and illness and sees the spread between eighty-year-olds grow.' },
        { num: '11.8', kind: 'Hypothesis', name: 'Measuring skulls to rank people: a refuted idea', deps: ['anat-11.6', 'popgen-7.1', 'epi-6.2'], refs: ['Gould 1978', 'Lewis et al. 2011'],
          pic: 'Reanalyse Samuel Morton’s published numbers from 1839: change grouping, body size and the mix of women and men, and the ranking moves. The reader sees that even careful measuring cannot rescue a question built on a false idea of race.' },
        { num: '11.9', kind: 'Method', name: 'Designing for bodies: percentiles and seat belts', deps: ['anat-11.6', 'anat-5.6'], refs: ['Bose et al. 2011', 'ANSUR II data'],
          pic: 'Fit a seat, a pedal and a belt to the middle ninety per cent in each measure using the open ANSUR II data, and count who fits all three. The reader then tests one dummy shape on many bodies and finds who is left unprotected.' },
        { num: '11.10', kind: 'Paper', name: 'The “average man”?',
          paper: { authors: 'Gilbert S. Daniels', year: 1952, title: 'The “average man”?', venue: 'Technical Note WCRD 53-7, Wright Air Development Center', doi: '10.21236/ad0010203' },
          introduces: [], deps: ['anat-11.9', 'stat-1.19'], refs: [],
          pic: 'Call roughly the middle third of pilots average in one measure, then in two, then in ten (cases drawn from an invented population). The reader guesses how many of 4,063 remain before each step and changes the correlation between measures to see when the answer stops being none.' },
        { num: '11.11', kind: 'Paper', name: 'Changes in the bodily form of descendants of immigrants',
          paper: { authors: 'Franz Boas', year: 1912, title: 'Changes in the Bodily Form of Descendants of Immigrants', venue: 'American Anthropologist 14 (3): 530–562', doi: '10.1525/aa.1912.14.3.02a00080' },
          introduces: [], deps: ['anat-11.8', 'causal-7.11'], refs: [],
          pic: 'Compare head shape of children born before and after their parents moved, then change the statistical model as later critics and defenders did. The reader judges whether the change is large, small or both, depending on the question.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Whose bodies? A history of anatomy',
      summary: String.raw`People in many places have studied the inside of the body, with their own questions and pictures. Knowledge grew by looking again, and also by taking bodies from the poor, the enslaved, the colonised and the murdered. That harm is part of the subject, and some of it is still being repaired. The chapter compares sources, follows bodies as well as books, and asks what consent and respect look like today. It shows no images of real remains.`,
      items: [
        { num: '12.1', kind: 'Method', name: 'Old medical texts read as sources', deps: ['anat-1.7'], refs: ['Persaud, Loukas & Tubbs', 'Shaw et al. 2020'],
          pic: 'Put side by side short passages from the Edwin Smith papyrus, the Sushruta Samhita, Mawangdui silk texts and a Greek treatise. The reader marks what was seen, what was inferred and what is a translator’s modern word, and avoids forcing one map on all.' },
        { num: '12.2', kind: 'Event', name: 'Galen’s animals and a thousand years of trust', deps: ['anat-12.1', 'anat-2.1'], refs: ['Persaud, Loukas & Tubbs'],
          pic: 'Compare statements by Galen with outlines of a human, a pig and a macaque and find which body he had on the table. The reader then follows one error, the net of vessels at the base of the brain, through later books.' },
        { num: '12.3', kind: 'Event', name: 'Ibn al-Nafis: blood must pass through the lungs', deps: ['anat-9.2', 'anat-12.2'], refs: ['Persaud, Loukas & Tubbs'],
          pic: 'Test three plans for blood to get from the right to the left side of the heart: pores in the wall, a leak, or a path through the lungs. The reader follows his thirteenth-century argument and asks what it could and could not prove.' },
        { num: '12.4', kind: 'Method', name: 'Drawing the inside: choices of anatomical artists', deps: ['anat-1.3', 'art-1.6'], refs: ['NLM, Historical Anatomies', 'Zarshenas et al. 2014'],
          pic: 'Compare digitised plates: Mansur ibn Ilyas’s Persian figures, Leonardo’s rotated views, Albinus’s idealised skeleton and Braune’s frozen sections. The reader redraws one joint in each manner and decides which question each picture answers best.' },
        { num: '12.5', kind: 'Event', name: 'Wang Qingren corrects the books, 1830', deps: ['anat-12.1', 'anat-9.10'], refs: ['Shoja et al. 2010'],
          pic: 'Set the book claims Wang Qingren rejected beside his own in Yilin gaicuo (“Correcting the errors of medicine”), on simple redrawn outlines, and mark each as better, worse or neither. The reader then explains his bloodless heart from what vessels look like after death.' },
        { num: '12.6', kind: 'Event', name: 'Body snatching and the Anatomy Act of 1832', deps: ['anat-12.4'], refs: ['Ghosh 2015'],
          pic: 'Balance the number of students, hanged convicts and robbed graves year by year. The law that ended the trade in Britain gave schools the unclaimed poor instead; the reader reads the clauses and decides who paid for the solution.' },
        { num: '12.7', kind: 'Event', name: 'Bodies taken from enslaved and Black communities', deps: ['anat-12.6'], refs: ['Halperin 2007'],
          pic: 'Read dated documents about Grandison Harris, bought in 1852 by the Medical College of Georgia and made to rob graves, and about the bones found there in 1989. The reader compares who lived in the town with who was taken, and where records are silent.' },
        { num: '12.8', kind: 'Event', name: 'Collected people: from colony to museum, and home', deps: ['anat-11.8', 'anat-12.6'], refs: ['Cornwall et al. 2024'],
          pic: 'Follow on a map the journeys of Sarah Baartman, returned to South Africa in 2002, and of ancestors returned to Māori and to Aboriginal communities. The reader works through a request for return and sees what proof is asked, and of whom. No images of remains.' },
        { num: '12.9', kind: 'Event', name: 'The Pernkopf atlas and victims of National Socialism', deps: ['anat-12.4', 'anat-12.6'], refs: ['Hildebrandt 2006', 'Czech et al. 2023'],
          pic: 'Put dated steps in order: an atlas is drawn, executed people are delivered to Vienna, questions are raised, an inquiry reports. The reader weighs positions of surgeons, historians and Jewish ethics on use, with and without telling the patient.' },
        { num: '12.10', kind: 'Concept', name: 'Consent: donated, unclaimed, executed, sold', deps: ['anat-1.10', 'anat-12.6', 'anat-12.9'], refs: ['Shupe et al. 2023', 'Habicht et al. 2018'],
          pic: 'Judge real, dated cases, among them the Visible Human man, executed in Texas in 1993, who had agreed to donate but not to this use, and unclaimed bodies in Texas medical schools. The reader changes one fact at a time (who agreed, to what, for how long) and finds where their own line lies.' },
        { num: '12.11', kind: 'Method', name: 'Who is in the picture? Auditing an atlas', deps: ['anat-1.8', 'epi-2.9', 'stat-8.7'], refs: ['Louie & Wilkes 2018', 'Beresheim et al. 2024'],
          pic: 'Code openly licensed plates by sex shown, skin tone, age and body size, then compare your counts with a second coder. The reader sets the rules for “no person visible” and sees how the result moves with them.' },
        { num: '12.12', kind: 'Paper', name: 'De humani corporis fabrica',
          paper: { authors: 'Andreas Vesalius', year: 1543, title: 'De humani corporis fabrica libri septem', venue: 'Basel: Johannes Oporinus', url: 'https://archive.org/details/gri_33125008502920' },
          introduces: [], deps: ['anat-12.2', 'anat-12.4'], refs: [],
          pic: 'Take three claims of Galen (a breastbone of seven parts, a jaw of two, pores in the heart wall) and test them on Vesalius’s plates and words: on the pores he was still cautious in 1543 and bolder in 1555. The reader also finds what he kept from Galen and where the bodies came from.' },
        { num: '12.13', kind: 'Paper', name: 'Kaitai shinsho (New Book of Anatomy)',
          paper: { authors: 'Johann Adam Kulmus, translated by Sugita Genpaku and colleagues', year: 1774, title: 'Kaitai shinsho (after J. A. Kulmus, Ontleedkundige tafelen)', venue: 'Edo: Suharaya Ichibē', url: 'https://www.nlm.nih.gov/exhibition/historicalanatomies/kulmus_home.html' },
          introduces: [], deps: ['anat-1.7', 'anat-12.1'], refs: [],
          pic: 'Translate a Dutch sentence word by word with a tiny glossary, as the team in Edo did, and coin a term where none exists. The reader compares three ways to do it, and asks why the book itself barely mentions Maeno Ryōtaku, who led the translating.' },
        { num: '12.14', kind: 'Paper', name: 'Recommendations for legacy anatomical collections',
          paper: { authors: 'J. Cornwall, T. H. Champney, C. de la Cova, D. Hall, S. Hildebrandt, J. C. Mussell, A. Winkelmann and V. B. DeLeon', year: 2024, title: 'American Association for Anatomy recommendations for the management of legacy anatomical collections', venue: 'The Anatomical Record 307 (8): 2787–2815', doi: '10.1002/ar.25410' },
          introduces: [], deps: ['anat-12.8', 'anat-12.10'], refs: [],
          pic: 'You find an unlabelled box of bones in a school cupboard (an invented case). The reader decides whom to call, what to record and what not to do, and compares the plan with the guidance and with ceremonies such as whakanoa in Aotearoa and the Silent Mentors of Taiwan.' },
      ],
    },
  ],
};
