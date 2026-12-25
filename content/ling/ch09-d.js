// Linguistics, chapter 9, part d: 9.9, 9.10 and 9.11. Views in ch09d.viz.js, models in ch09d.model.shared.js, data in ch09d.data.shared.js.
import { creoleViz, depthViz, voicesViz } from './ch09d.viz.js';

const RAW = 'https://raw.githubusercontent.com/', GLOTTO = RAW + 'glottolog/glottolog-cldf/master/cldf/values.csv', ASJP = RAW + 'lexibank/asjp/master/cldf/forms.csv', GRAM = RAW + 'grambank/grambank/master/cldf/values.csv';

export default {
  collection: 'ling', chapter: 9,
  items: [
    {
      num: '9.9', kind: 'Concept', name: 'Isolates and the time depth of the comparative method',
      deps: ['ling-9.6'], see: ['ling-8.4', 'stat-7.13'], tags: ['isolates', 'chance resemblance', 'permutation test', 'word lists'], credit: 'The limit of 6,000 to 10,000 years is credited to Nichols, 1992, Ringe, 1995, and Kaufman & Golla, 2000 (not read)',
      refs: ['Fromkin et al. (syllabus guide; not read for this page)', 'Greenhill, Atkinson, Meade & Gray 2010, Proc. R. Soc. B 277 (abstract, introduction, parts of the discussion)', 'Pagel, Atkinson, Calude & Meade 2013, PNAS 110 (abstract, results)', 'Wichmann, Holman, Brown, Dryer & Ran 2025, ASJP database, version 21', 'Hammarström, Forkel, Haspelmath & Bank 2026, Glottolog 5.4', 'Ringe 1992 and 1995; Nichols 1992; Kaufman & Golla 2000; letters by Mahowald & Gibson and by Heggarty, PNAS 2013 (not read; known from the works above)'],
      links: { 'word lists (ASJP)': ASJP, 'families and isolates (Glottolog)': GLOTTO, 'grammar opens no older window': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2894916/', 'a claim of 14,000 years': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3666749/' },
      statement: String.raw`An **isolate** is a language for which no relative has been *shown*. The word speaks of evidence, not of age: every language has an equally long line of speakers behind it. Glottolog lists 183 isolates, among them Basque, Burushaski and Zuni; 78 of them are no longer spoken.

Why can relatives go unnoticed? If each language keeps a share $r$ of its basic words in 1,000 years, two sisters still share
$$c=r^{\,2t}$$
of them $t$ thousand years after their split. Unrelated lists also match, on a share $p$ of the meanings, by chance. So the expected share of matches is
$$c+(1-c)\,p.$$
As $c$ shrinks, true matches sink into the chance ones. How soon depends on $r$, on $p$ and on the length of the list. There is no fixed wall.`,
      idea: String.raw`Any two languages have look-alikes. The question is whether they have *more* than they should. A fair test keeps both word lists as they are and shuffles only the meanings. The sounds of both languages stay; the link between sound and meaning is cut. If shuffled lists do as well as the real ones, the matches prove nothing.

With a rate of 80.5% and 5% chance matches, a list of 100 meanings needs 10 matches, and relatives are found half of the time after 7.0 thousand years. At 86% this becomes 10.0. The often-quoted limit of 6,000 to 10,000 years comes out, and it moves with every assumption.

Counting look-alikes is only the start. Proof of kinship comes from **regular correspondences** and shared irregular grammar. Indonesian and Hawaiian share no look-alike on our lists. Yet where one has *t*, the other has *k*, word after word: *mata, maka* “eye”; *mati, make* “die”. Such rules survive when likeness is gone.`,
      caption: String.raw`**Let two languages drift apart:** move the years and watch green words vanish while red ones stay. Then find the age at which the curve falls to one half, and move it: keep 86% of the words, let kept words change beyond recognition, double the list. Switch off *show which matches are real*: this is all that a linguist sees. **Compare two real lists:** each dot is a pair of words that begin alike; only the diagonal has the same meaning. Try *English and Basque*, then let only the first word on each list count. Try *Indonesian and Hawaiian* and read down the columns. **One language against all:** Basque first, then Burushaski. The red curve on the right lies above the dashed line: more false alarms than chance alone explains.`,
      scope: String.raw`**The model** treats words as independent, with one constant rate for all, which real words do not have (9.6). It compares two languages only. Real families are shown with many languages at once, old texts and regular sound changes, and this reaches further. The numbers follow from an exact one-sided 5% test.

**The real lists** hold up to 100 meanings, in the simple spelling of ASJP; the table on the page rewrites it roughly in phonetic letters. Two words “match” if the types of their first two consonants agree (such as p, b, f, v as one type). This rule was chosen by a researcher, and so was the choice whether synonyms count. With Basque it matters: English then has 9 matches (chance does as well in 2.3% of cases), without synonyms 5 (16%). With 595 pairs, some will pass whatever the rule. The pairs are not independent either.

**False alarms** have causes beyond luck. Lists contain loans, for example English *skin* from Norse; ASJP marks them only in part, so we could not take them out. “No relation shown” means that Glottolog puts the two in different families. A small p-value is no proof of kinship, and a large one is no proof against it: English and Armenian are related and match on 1 of 98.

**Does grammar reach further back?** Greenhill and colleagues found that features of grammar change about as fast as basic words and fit a family tree less well. They add that a few may be slower.

**A bold claim.** Pagel and colleagues proposed a family of seven families across Eurasia, some 14,450 years old, from the words that change most slowly. Two letters in the same journal object, one that short, frequent words look alike by chance more easily, one under the title “faces in the fire”. The authors replied that they see no problem with short words. We know letters and reply by their titles only.

In Glottolog Korean and Ainu are small families, not isolates; other catalogues may differ.`,
      viz: depthViz,
    },
    {
      num: '9.10', kind: 'Phenomenon', name: 'Pidgins and creoles',
      deps: ['ling-9.2'], see: ['ling-9.9'], tags: ['creoles', 'language contact', 'Tok Pisin', 'grammar'], credit: 'Creole debate: Bickerton, 1984; Bakker and colleagues, 2011; DeGraff, 2005; Blasi, Michaelis & Haspelmath, 2017',
      refs: ['Fromkin et al. (syllabus guide; not read for this page)', 'Skirgård and others 2023, Grambank 1.0', 'Wichmann, Holman, Brown, Dryer & Ran 2025, ASJP database, version 21', 'APiCS Online, language 22: Tok Pisin', 'Doctoral thesis on Tok Pisin, University of Regensburg 2011 (chapters 1 and 2, passages)', 'Aboh & DeGraff 2017, A null theory of creole formation (parts)', 'Bickerton 1984; Blasi, Michaelis & Haspelmath 2017; Sessarego 2020 (abstracts); Bakker, Daval-Markussen, Parkvall & Plag (conference abstract)', 'Bakker and others 2011; DeGraff 2005; McWhorter 2001; Keesing 1988; Mühlhäusler 1985 (not read; known from the works above)'],
      links: { 'grammar features (Grambank)': GRAM, 'word lists (ASJP)': ASJP, 'Tok Pisin in APiCS': RAW + 'cldf-datasets/apics/master/cldf/values.csv', 'history of Tok Pisin': 'https://epub.uni-regensburg.de/19705/4/Diss_JZ_20-02-2011.pdf', 'a biological programme': 'https://www.cambridge.org/core/journals/behavioral-and-brain-sciences/article/language-bioprogram-hypothesis/8E3812383ED990C3F0ECC874D9C73D97', 'creoles as a type': 'https://www.eva.mpg.de/lingua/conference/2010_APiCS/pdf/Plag_et_al.pdf', 'no exception': 'https://linguistics.mit.edu/wp-content/uploads/aboh-and-degraff-2017-null-theory-of-creole-formation.pdf', 'grammars are handed on': 'https://ideas.repec.org/a/nat/nathum/v1y2017i10d10.1038_s41562-017-0192-4.html', 'not all of them': 'https://ideas.repec.org/a/pal/palcom/v7y2020i1d10.1057_s41599-020-00611-x.html' },
      statement: String.raw`A **pidgin** arises between groups without a common language and is at first nobody’s mother tongue. A **creole** is the full language of a community, with native speakers, that grew out of such contact. Its **lexifier** gave most of the words; the other languages of the people who made it are its **substrate**.

Tok Pisin is a national language of Papua New Guinea with millions of users. On a list of 40 basic words, 26 begin like the English word, where chance would give about one. It is no broken English. It has distinctions that English lacks: *yumi* is “we, with you”, *mipela* “we, without you”, as in Tolai and many languages of the region.

How much of the grammar came from there is a question of evidence, and it needs a control.`,
      idea: String.raw`Count the features of grammar on which English and Tolai differ. Tok Pisin goes with Tolai on 38 of 60, with English on 21. That looks like proof. Now put Fon in Tolai’s place, a language of West Africa that had no part in Tok Pisin: 39 of 58. Most of the agreement is a shared *absence* of rare English features, such as a gender in pronouns.

So count only what is **present**. Tolai has 24 features that English lacks, and Tok Pisin has 10 of them. Fon has 12, and Tok Pisin has 7. The control still wins. Take away what Fon has too: of the ten, Fon also has four, and for two its value is not known. Four features are left: “we” with and without you, a dual, a special form of pronouns after prepositions, and a causative made by an ending. These fit the known contact. The count alone cannot prove it: the share is no higher than for Fon.

The same care is needed for the larger question whether creoles are a type of their own.`,
      caption: String.raw`**Where are the words from?** Tok Pisin is in bold, with the word of the other language below. The word chosen first, *diwai*, matches nothing by our rule; read why this is no proof. Compare the list with Tolai and Patpatar too, then loosen the rule to the first consonant type and watch the blue marks: chance now does more. **What counts as evidence?** Go through the three ways of counting from left to right, and at each step change the source to Fon. Step through the features to read them. **Which languages are most alike?** The map shows where the closest languages are spoken. Compare Tok Pisin with Jamaican and Nubi. Then change what *alike* means, leave out creoles with words from the same language, and see who is left.`,
      scope: String.raw`**Creole does not mean simple.** No language here is a reduced form of another, and nobody chose the settings in which many of these languages arose. The creoles of the Caribbean grew up in colonies built on the forced labour of enslaved Africans. Tok Pisin spread among workers on Pacific plantations and ships. Keesing puts its formative time on ships in the central Pacific; Mühlhäusler puts it on plantations in Samoa, and thinks that the influence of the substrate is overrated.

**Who holds what.** Bickerton: children created creole grammar from a biological programme, in Hawaii within one generation. Bakker and colleagues: creoles form a “structurally distinguishable subgroup”. McWhorter: they have the simplest grammars. On the other side, DeGraff, and Aboh and DeGraff: creoles arise by the same ways of learning as all languages, and treating them as exceptions has roots in colonial thinking. Blasi and colleagues compared 48 creoles with 111 other languages: a common profile can be detected, but it stems from the many Western European and West African languages in their history, and they call a pidgin stage into question. Sessarego disputes both that grammars are handed on so robustly and that creoles are the simplest. The path from pidgin to creole by way of children is one hypothesis, not the definition.

**Our map tests none of these papers.** It uses yes-or-no features of Grambank, at least 120 of them for each pair. Creoles do lie closer to each other than chance would have it, and some, such as Tok Pisin and Nubi, also lie close to other languages of their region. Both sides can point to that. Part of the likeness has plain causes: Caribbean creoles with English words share a history, and several were coded for Grambank by the same person, as were Tok Pisin and Tolai (called Kuanua there). Grambank asks about grammar only, and a shared “no” says little. Which languages we marked as creoles is our choice; varieties of Malay that some also count as contact languages are left unmarked.

**The words** come from a short list of basic meanings. Tok Pisin also has words from Tolai and its relatives, from German and from Malay, which the list hardly shows. A mismatch under our rule does not show that a word is not English.`,
      viz: creoleViz,
    },
    {
      num: '9.11', kind: 'Phenomenon', name: 'Language endangerment and death',
      deps: [], see: ['demo-5.3', 'demo-5.1', 'ling-8.12'], tags: ['endangered languages', 'transmission', 'revitalisation', 'demography'], credit: 'Krauss, about 1995 (transmission to children); Bromham and colleagues, 2022 (predictors)',
      refs: ['Fromkin et al. (syllabus guide; not read for this page)', 'Hammarström, Forkel, Haspelmath & Bank 2026, Glottolog 5.4', 'Bromham 2023, review, Cambridge Prisms: Extinction (parts, table of scales)', 'Krauss, Status of Native American language endangerment, in Stabilizing Indigenous Languages, pp. 15–18', 'Bromham 2021, text on the study of 2022', 'Wikidata, numbers of speakers', 'Bromham and others 2022, Nature Ecology & Evolution 6 (not read; known from the first author’s text and the review)'],
      links: { 'status of languages (Glottolog)': GLOTTO, 'review of the field': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11895721/', 'who still speaks it?': 'https://www8.nau.edu/jar/SIL/Krauss.pdf', 'causes and forecast': 'https://communities.springernature.com/amp/posts/what-is-the-future-of-the-world-s-linguistic-diversity', 'speaker numbers (Wikidata)': 'https://query.wikidata.org/' },
      statement: String.raw`A language is **endangered** when fewer and fewer children learn it, whatever the number of its speakers. By the scale in Glottolog, 61% of 6,702 spoken languages that still have speakers are endangered to some degree. In 24% all generations still use the language, but it is losing speakers; in the other 37% parents no longer pass it on. A further 972 are listed as no longer spoken.

Let a share $s$ of speaking parents pass the language on, and let a school teach a share $q$ of the other children. If $f$ is the share of children who learn it, then from one generation to the next
$$f_{\text{next}}=s f+(1-s f)\,q.$$
Without a school, $f$ shrinks whenever $s<1$. With one it settles at
$$f^{*}=\frac{q}{1-s+s\,q}.$$
Many communities prefer *sleeping* to *dead*: a language with records can be taken up again.`,
      idea: String.raw`A language dies out differently from a species. The people live on; they, or their children, speak another language. That can come about without a single day of decision. If no child learns it from now on, the number of speakers falls slowly at first, because the adults are still there, and the last voices fall silent some ninety years later.

Size changes this little. In our model a community of 250,000 lasts nine years longer than one of 650, if no child learns the language in either. Krauss, who counted languages by the age of their speakers, wrote: “A large number of speakers in itself does not assure survival.”

Why do families stop? Often under pressure: conquest and removal, schools that punished children for their language, work and government in another tongue. In the study by Bromham and colleagues the number of first-language speakers predicts endangerment best; more roads and more years of schooling go with higher risk, contact with other local languages with lower. These are links, not proofs of cause.`,
      caption: String.raw`**The world today:** each circle sums up the languages of one cell of the map. Look at *Australia*, then at *Papunesia* (New Guinea, the islands of South-East Asia and the Pacific). Then count from *moribund* only: the share depends on the scale. **Who still speaks it?** Move the year and watch the speakers grow old. Press *Small, but every child learns it*, then *Large, but no child learns it*, and compare the ends. Now let 20% of the other children learn it at school, and move the first year of school. **Is small the same as endangered?** Move the limit for “small”. The larger, the safer, on average, but there are exceptions at both ends.`,
      scope: String.raw`**The status** of each language is a judgement on a scale. Catalogues differ: the review gives 63% endangered for Glottolog, 43% for Ethnologue and for ELCat, 50% for the UNESCO atlas, with different totals. Sign languages are not in our counts. Eleven spoken languages without a status are left out, and eight that span several areas are counted only for the world. The words *moribund* and *extinct* belong to the scale; many communities find them hurtful. On the page we write *no longer spoken* for the last class.

**The contrast** of the two buttons follows two cases in the review: Neko in Papua New Guinea, about 650 speakers and not endangered; and Domari in the Middle East and North Africa, over 250,000, severely endangered. The ages and rates are ours, not data on these communities.

**The model** keeps the size of the community constant, lets half of all people reach 74, and takes everybody as a speaker at the start. A child has “speaking parents” with the share of speakers among people of 20 to 39. Children learn once and never forget; adults who learn later, and people moving away, are left out. The numbers are averages, so chance in small groups is missing. The coloured strip follows the question of Krauss, who still speaks it: “few” means fewer than one in ten of an age group. The label *silent* means fewer than one expected speaker.

**It can be reversed.** Of more than 4,000 members of the Squamish nation in Canada, few are left who learned Sḵwx̱wú7mesh Sníchim as a first language; 10% of the community are now learning it in school and as adults.

**In 1995 or so** Krauss counted 175 Indigenous languages in the United States, with children learning about 20 of them, and judged only 300 to 500 of some 6,000 languages of the world safe. Bromham and colleagues expect that without intervention loss could triple within 40 years, and that 1,500 languages could fall silent by 2100. These are forecasts, not measurements.

**Speaker numbers** are weak data. Wikidata has one for only 1,645 of the languages, mixes first and second languages and different years, and languages with a number need not be typical. We found no open source for the common claim about how many languages have under 1,000 speakers in the whole world.`,
      viz: voicesViz,
    },
  ],
};
