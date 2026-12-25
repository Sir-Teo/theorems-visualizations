// Law and Legal Reasoning, chapter 1, part b: 1.5–1.8. Views in ch01b.viz.js, models in ch01b.model.shared.js.
import { codesViz, crashViz, personViz, relationsViz } from './ch01b.viz.js';

const HOHFELD = 'https://persweb.wabash.edu/facstaff/helmang/phi213-1314S/phi213-txtbrwsr/Hohfeld/Hohfeld1913.html', RIGHTS = 'https://plato.stanford.edu/entries/rights/', ZA = 'https://www.constituteproject.org/constitution/South_Africa_2012?lang=en', EC = 'https://www.constituteproject.org/constitution/Ecuador_2021?lang=en';
const UK = 'https://www.legislation.gov.uk/', CA = `${UK}ukpga/2006/46/section/`, RTA = `${UK}ukpga/1988/52/section/`, BUZER = 'https://www.buzer.de/';
const HAGE = 'Hage, Waltermann & Akkermans (eds), Introduction to Law, 2nd ed. (2017)', NOTREAD = '(syllabus guide; not read for this page)';

export default {
  collection: 'law', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Concept', name: 'Rights, duties, powers and immunities',
      deps: ['law-1.1'], see: ['law-1.6'], tags: ['Hohfeld', 'claims and duties', 'powers'],
      credit: 'Wesley Newcomb Hohfeld, 1913',
      refs: ['Hohfeld 1913, Some Fundamental Legal Conceptions as Applied in Judicial Reasoning, Yale Law Journal 23, 16–59 (read in a web transcription)', 'Wenar, Rights, Stanford Encyclopedia of Philosophy, sections 2.1 and 2.2', 'SEP “Legal Rights” (syllabus guide; only its contents were seen)', `${HAGE}, ch. 3 ${NOTREAD}`],
      links: { 'Hohfeld 1913': HOHFELD, 'SEP: Rights': RIGHTS, 'Constitution of South Africa': ZA, 'Constitution of Ecuador': EC },
      statement: String.raw`The word “right” hides four different relations. Each one joins **two** people, about **one** act, in **one** legal system, and each has two ends:
$$\begin{aligned}\text{claim}&\leftrightarrow\text{duty}\\ \text{privilege}&\leftrightarrow\text{no-right}\\ \text{power}&\leftrightarrow\text{liability}\\ \text{immunity}&\leftrightarrow\text{disability}\end{aligned}$$
- X has a **claim** that Y does something exactly when Y has a **duty** to X to do it.
- X has a **privilege** (a liberty) to do something exactly when X has no duty to Y *not* to do it. Y then has a **no-right**.
- X has a **power** when X can change Y’s legal position by a voluntary act. Y then has a **liability**.
- X has an **immunity** when Y cannot change X’s position. Y then has a **disability**.
Change one end and the other end changes with it.`,
      idea: String.raw`The two ends change together because they are one relation, described from two sides. This is a matter of meaning, not a discovery about people. The real discoveries concern what does **not** follow.
A privilege brings no claim. Hohfeld lets the owners of a salad say: eat it if you can, but we do not agree not to interfere. The eater does no wrong by eating, and the owners do no wrong by holding on to the dish.
A privilege is not the opposite of every duty, only of the duty with the **opposite** content. An owner who has contracted with a neighbour to go on the land may go in and must go in.
Claims and privileges say what is owed now. Powers and immunities say who can change that. So one everyday “right” of an owner is a bundle of all four, held against very many people at once.`,
      caption: String.raw`**Two people, one piece of land.** X owns it. Press “X gives leave”: two lines of the board change. Claim and duty become no-right and privilege, and X’s power is now a power to take the leave back. X may still lock the gate. Now let X offer to leave the gate open, and let Y accept. Only the acceptance creates the duty. Next choose the promise not to take the leave back, offer it and accept it: X’s power turns into a disability. Last, do the same with watering the trees, and find X with a privilege *and* a duty to go in.
**Test a saying.** Each small box is one of the 36 situations that these acts can reach. Red boxes break the saying. Choose a box, or use the buttons, and read why on the board. The last saying never breaks here. The scope tells what is outside this small world.
**What does “right” mean here?** Read a sentence, then choose a relation, or tap its field. Some readings are said by the words, some go further, some are disputed.`,
      scope: String.raw`**Our small world.** The board shows six relations of many. A promise binds only when Y accepts it; what Y gives in return is left out. We assume that a binding promise to keep the leave makes taking it back without effect. Some systems may instead treat it as effective but a breach. The story is invented; the owner and the salad are Hohfeld’s.
**Words.** Hohfeld wrote “right” or “claim”, and “privilege”; “liberty” is a later favourite. He warned that strict definitions of these relations fail; the “exactly when” above is the modern form. “Liability” is not blame, and “disability” is not a state of the body.
**Disputed: what is a right for?** The **will theory** says that a right gives its holder control over another’s duty. It has trouble with infants and comatose adults, who control nothing, and with rights nobody can give up, such as the right not to be enslaved. The **interest theory** says that a right protects the holder’s interest. It has trouble with a judge’s power to sentence, which does not serve the judge, and with a spouse’s lottery ticket: you gain if it is paid, but the right is not yours. Both have defenders (Wenar, section 2.2).
**The sentences.** The labels are readings, ours or Hohfeld’s, not verdicts of a court. This page is for learning and is not legal advice.`,
      viz: relationsViz,
    },
    {
      num: '1.6', kind: 'Concept', name: 'Who can be a legal person?',
      deps: ['law-1.5'], see: ['law-1.8'], tags: ['legal personality', 'representation', 'rights of nature'],
      credit: 'Statutes, constitutions and judgments named on the page, 1996–2019',
      refs: ['Supreme Court of India, M Siddiq v Mahant Suresh Das, 9 November 2019, paras 86–93, 193–206, 346–353 (in passages)', 'Supreme Court of India, Shiromani Gurudwara Parbandhak Committee v Som Nath Dass, 29 March 2000 (in passages)', 'Te Awa Tupua (Whanganui River Claims Settlement) Act 2017, New Zealand, ss 14–21, 41, 43, 56–59', 'Companies Act 2006, United Kingdom, ss 3, 16, 44, 51, 154, 156, 260, 261', 'Constitution of South Africa 1996, ss 8, 28; Children’s Act 38 of 2005, ss 14, 15, 18', 'Constitution of Ecuador 2008, Arts 10, 71, 72', `${HAGE}, ch. 3 ${NOTREAD}`],
      links: { 'India 2019': 'https://indiankanoon.org/doc/107745042/', 'India 2000': 'https://indiankanoon.org/doc/1478973/', 'Te Awa Tupua Act': 'https://centerforenvironmentalrights.org/s/New-Zealand-Te-Awa-Tupua-Whanganui-River-Claims-Settlement-Act-2017.pdf', 'UK: contract before incorporation': `${CA}51`, 'UK: effect of incorporation': `${CA}16`, 'UK: limited companies': `${CA}3`, 'UK: a member’s claim': `${CA}260`, 'Constitution of South Africa': ZA, 'Children’s Act': 'https://www.justice.gov.za/legislation/acts/2005-038%20childrensact.pdf', 'Constitution of Ecuador': EC, 'Atrato, Colombia 2016': 'https://www.corteconstitucional.gov.co/relatoria/2016/t-622-16.htm' },
      statement: String.raw`A **legal person** is whoever, or whatever, a legal system treats as a holder of rights and duties of its own. It need not be a human being, and it need not be able to speak. The Supreme Court of India put it this way in 2019: the character of the personality “is determined by the purpose sought to be achieved” by conferring it.
So “person” is not one bundle that is the same for all. For each holder three questions stay open:
(a) which rights and which duties does it have?
(b) who may speak and act for it?
(c) who gains when it wins, and who pays when it owes?
A right whose holder has no voice remains a right, but a claim from it cannot start.`,
      idea: String.raw`Personhood separates one pocket and one name from all others. That is its use. A company can owe a debt that its members do not owe. A child’s property is not the parents’ property. A deity’s land does not belong to the manager of the temple.
But a name does not act. So each system adds a voice: a guardian, directors, a shebait, an office such as Te Pou Tupua. And it may add a second voice for the day when the first one fails: a worshipper as “next friend” in India, a member’s claim in a British company, a lawyer for the child in South Africa.
Rights can also do without a named office. Ecuador lets anybody call on the authorities for nature. And protection can do without a new person. In 2019 the Indian court refused to make a piece of land a person, because worshippers could be protected by a court-made scheme, and because other people’s claims to the land would have been wiped out.`,
      caption: String.raw`**Follow one claim.** Start with Te Awa Tupua, from which something is taken, and read the three answers. Then set its usual voice to “is missing or fails”. The right is still there, but the claim stops at the second question. Look along the other lines: which holders have a second voice in the text? Now change the case to “somebody claims against it”. For nature in Ecuador the first question already ends the matter.
**Before and after a person exists.** This is British company law. Ten days before the company exists, the founder signs for it, and owes the whole price. Drag the gold point, or use the slider, past the day of incorporation. Now the company is bound. Its own money goes first, then what members still owe on their shares, and the seller carries the rest. Raise the price and watch the red part grow. Go back to a day before and try the agreement that the founder is not bound.`,
      scope: String.raw`**Dates.** Each answer comes from the passages read, in the version named: India 2000 and 2019, New Zealand 2017 as first enacted, South Africa 1996 and 2005, Ecuador 2008, the UK in December 2026. “Not said” means not said *there*; other rules may fill the gap. For Te Awa Tupua, the empty office is our thought experiment, not an event.
**Te Awa Tupua** is, in the words of the Act, an indivisible whole from the mountains to the sea, with physical and metaphysical elements. The Act settles claims of Whanganui iwi against the Crown; it is not a general law on rivers. The riverbed it holds must not be sold or mortgaged (s 43).
**Money mode.** All sums are invented. We assume that the seller deals with the founder of a company limited by shares, that the seller has already delivered, that no other debts exist, and that the founder can pay. Claims outside the contract, such as one to get the goods back, are left out. A seller can ask for a personal guarantee; that is left out.
**History.** Personhood has also been denied to human beings. The Indian court, quoting Roscoe Pound, recalls three cases. An enslaved person was not a person in earlier Roman law. French colonies put enslaved people in the class of legal persons by a statute of 1833, before slavery ended there. And free Black people in many states of the USA had no legal rights down to the Civil War.
**Disputed.** Whether rivers, animals or machines *should* be persons, and whether the name helps without money and a voice, is an open political question. The routes differ too: in 2016 Colombia’s Constitutional Court named the state and the ethnic communities together as guardians of the Atrato. In 2019 the Indian court saw no need for personhood where existing law protects well enough. The page takes no side. This is not legal advice.`,
      viz: personViz,
    },
    {
      num: '1.7', kind: 'Event', name: 'The first written law collections',
      deps: ['law-1.1', 'ling-7.2', 'bighist-5.9'], tags: ['Hammurabi', 'Ur-Nammu', 'Twelve Tables', 'Gortyn'],
      credit: 'Scribes of Ur (c. 2100 BCE), Babylon (c. 1750 BCE), Gortyn and Rome (5th century BCE)',
      refs: ['King, The Code of Hammurabi (1910), Avalon Project, sections 116–252 in part and epilogue', 'Johns, The Oldest Code of Laws in the World (1903), Project Gutenberg 17150, sections 193–221', 'Avalon Project, The Twelve Tables, Table VIII', 'Slanski 2012, The Law of Hammurabi and Its Audience, Yale Journal of Law & the Humanities 24 (in passages)', 'Wikipedia, Code of Ur-Nammu; Code of Hammurabi, section on theories of purpose; Gortyn code', 'Internet History Sourcebooks, The Law Code of Gortyn (selections)'],
      links: { 'Hammurabi, tr. King': 'https://avalon.law.yale.edu/ancient/hamcode.asp', 'Hammurabi, tr. Johns': 'https://www.gutenberg.org/cache/epub/17150/pg17150.txt', 'Ur-Nammu': 'https://en.wikipedia.org/wiki/Code_of_Ur-Nammu', 'Twelve Tables': 'https://avalon.law.yale.edu/ancient/twelve_tables.asp', 'Gortyn (selections)': 'https://sourcebooks.fordham.edu/ancient/450-gortyn.asp', 'Slanski 2012': 'https://openyls.law.yale.edu/server/api/core/bitstreams/81efb5aa-9fea-4f81-8062-55f94f2f1b2b/content', 'theories of purpose': 'https://en.wikipedia.org/wiki/Code_of_Hammurabi' },
      statement: String.raw`The oldest law collection whose text we still have, in part, is that of **Ur-Nammu**, from Ur, about 2100 BCE. The famous stele of **Hammurabi** of Babylon, about 1750 BCE, is the longest of its kind, with 275 to 300 provisions, but it is some 350 years younger. Fifth-century **Gortyn** in Crete and the Roman **Twelve Tables** (by tradition 451–450 BCE) are later again.
Three common stories can be tested on these texts:
(a) that people first took revenge and only later took money;
(b) that an injury always had a price that followed rank;
(c) that the texts were statutes, which judges applied.
What survives speaks against (a). For (b), Ur-Nammu’s clauses on injury name no rank at all. On (c) scholars disagree.`,
      idea: String.raw`**Order.** Ur-Nammu asks 30 shekels of silver for an eye. Hammurabi, later, takes the eye of the offender if the victim is of high rank, and 60 shekels if the victim is a commoner. So the oldest text we have takes money. This is no law of progress in the other direction either: the two come from different cities and languages, and older texts are lost.
**Rank.** “An eye for an eye” holds in Babylon only when the victim is of high rank; the usual reading adds: and the offender too. A slave’s eye costs half the slave’s price, and we must suppose that the owner was paid.
**Use.** If judges applied a statute, some records should name it. With $n$ records, each naming it with chance $r$ independently of the others, the chance of finding no mention is
$$(1-r)^n.$$
Silence is strong evidence only if naming the law was usual. Judges did name royal debt-relief decrees, which makes the silence about the Code more telling. But judges in many systems do not cite what they follow.`,
      caption: String.raw`**One injury, four texts.** Code the four texts: does the offender pay, suffer the same, or either, depending on the case? Is the victim’s rank named? Tap a text or use the controls. Then test the three claims, or press “Fill in our coding” and compare. Change the injury to “limb or bone”: Rome now has a rule. Gortyn’s fields stay empty, because no rule on such injuries stands in the selection we read.
**One text, three ranks.** This is Hammurabi alone. Choose a harm and the ranks of both people. A dashed frame means that the clause says only “a man” or “he”, and that applying it to this offender is our reading. The top row is solid because “a man” is usually read as a man of high rank. For the slave’s eye, move the assumed price: at 120 shekels it equals the commoner’s 60. Then choose “a blow”, where both ranks matter.
**Was it used in court?** Set how many records were searched and how often they would cite a law in force. Lower the citing rate from 1% to 0.1%: the surprise is gone. Then judge the six pieces of evidence one by one.`,
      scope: String.raw`**Translations.** Hammurabi follows Johns (1903) and King (1910); King prints “gold” where Johns has silver, and other names for the ranks. We say “high rank” for *awilum* and “commoner” for *mushkenum*. Ur-Nammu is read in the translation on Wikipedia; the modern edition by Miguel Civil (2011) was not read. Section numbers differ between editions. The Twelve Tables are known only from later quotations. Rules are given in our own words.
**Units.** A shekel, an *as* and a stater are different things, and centuries lie between them. Compare amounts only inside one text: 2 to 1 for free and slave in Rome, 15 to 1 for eye and tooth in Ur-Nammu.
**Gortyn** does fix sums by status elsewhere: seizing a person before trial cost 10 staters for a free man, 5 for a slave.
**Dates.** Hammurabi’s reign, 1792–1750 BCE, follows the middle chronology.
**The dispute.** Landsberger (1950) stressed that judges do not cite the Code; Kraus and Bottéro saw learned work, Oppenheim social criticism. Slanski stresses public display and royal memory. These views are reported from Slanski and from a survey article; of these scholars only Slanski was read. Our formula takes records as independent, all of the kind in which one would cite, and well searched. None of this is certain. The rates are yours, not measurements.`,
      viz: codesViz,
    },
    {
      num: '1.8', kind: 'Concept', name: 'One event, many branches of law',
      deps: ['law-1.5'], see: ['law-1.6'], tags: ['branches of law', 'tort', 'conflict of laws', 'accident compensation'],
      credit: 'Statutes of Germany, Great Britain, India and New Zealand, and EU rules, as dated on the page',
      refs: ['Germany: StVG §§ 7, 8a, 12, 16, 18; StGB §§ 222, 229, 315c, 316; BGB §§ 280, 823, 839; Basic Law, Art. 34', 'Great Britain: Road Traffic Act 1988, ss 2B, 2C, 3A, 5, 145; Consumer Rights Act 2015, ss 48, 49; Human Rights Act 1998, ss 6, 7', 'India: Motor Vehicles Act 1988, ss 146, 164, 166–168, 184, 185', 'New Zealand: Accident Compensation Act 2001, s 317, quoted in Austin v Roche Products [2021] NZSC 30', 'Regulation (EC) No 864/2007 (Rome II), Art. 4; Regulation (EU) No 181/2011, Arts 2, 7', `${HAGE}, chs 1, 3 ${NOTREAD}`],
      links: { 'Germany: keeper’s liability': `${BUZER}7_StVG.htm`, 'Germany: the limit': `${BUZER}12_StVG.htm`, 'Germany: public carriers': `${BUZER}8a_StVG.htm`, 'Germany: drink and danger': `${BUZER}315c_StGB.htm`, 'GB: s 3A': `${RTA}3A`, 'GB: s 2B': `${RTA}2B`, 'GB: s 2C': `${RTA}2C`, 'GB: insurance': `${RTA}145`, 'GB: care and skill': `${UK}ukpga/2015/15/section/49`, 'GB: public authorities': `${UK}ukpga/1998/42/section/6`, 'India: Motor Vehicles Act': 'https://indiankanoon.org/doc/785258/', 'New Zealand: Austin v Roche': 'https://www.courtsofnz.govt.nz/assets/cases/2021/2021-NZSC-30.pdf', 'Rome II, Art. 4': `${UK}eur/2007/864/article/4`, 'bus and coach passengers': `${UK}eur/2011/181` },
      statement: String.raw`A bus crash is one event. For the law it is several, because each branch asks its own question about the same facts:
- **criminal law:** should the state punish the driver?
- **liability or compensation:** who pays the injured person, and is fault needed?
- **contract:** did the carrier break a promise to the passenger?
- **public law:** did a public body breach a duty of its office?
Several answers can stand side by side. One fact may move one branch and leave the others still. Which branch exists at all, and what it needs, **depends on the country and on the date**. If the case crosses a border, a further rule must first say whose law applies.`,
      idea: String.raw`The branches have different aims, so they need different facts. Punishment looks at the driver’s conduct. Money for an injury can look at the victim’s need instead. In Germany the keeper of the bus pays without fault. In New Zealand a public scheme pays, and the court may not give compensation for the same injury. In India a fixed sum needs no proof of fault. In Great Britain the insurance covers *liability*, so somebody must be liable first.
That is why the same new fact, a drunk driver, matters for punishment but often not for the money.
Liability without fault has a price. Germany limits it. For $n$ injured passengers of a paid bus the limit for death and injury is, in millions of euros,
$$5+0.6\,\max(0,\,n-8).$$
If all claims together are larger, each shrinks in the same proportion.`,
      caption: String.raw`**Change one fact.** In Great Britain, turn on “the driver was drunk”: only punishment changes. Turn off “drove carelessly”: now the money becomes doubtful and the ticket closes. Switch the country to Germany: the money is open again, without fault. In New Zealand a public scheme takes the place of the claim. Put the victim on the pavement, or give the bus to the city, and see which answers move.
**Whose law?** The driver errs in A, the harm occurs in B. Move the place of the mistake: the law stays. Give both sides a home in C, and C’s law applies. Add a closer link to A, and it wins.
**A limit on the money.** This is German liability without fault. Twenty passengers and two others claim €800,000 each. Lower the number of passengers until all is paid. Then lower the average claim to €600,000 and look at the two lines: beyond eight passengers they run side by side, because each further passenger lifts the limit by just that sum.`,
      scope: String.raw`**Not legal advice.** The page shows a few sections of a few statutes, read in December 2026. Courts, exceptions, time limits and proof are left out. “Open” means that the section fits these facts, not that a claim would win. “Depends” names the missing fact. We take “badly hurt” as the “serious injury” of British law (s 2C, in force since 28 June 2022).
**What was not read** is marked as such: New Zealand’s traffic offences, India’s general criminal code and its law of contract. The Indian text comes from a private site with undated amendments. The euro figures of Regulation 181/2011 were not checked; its Art. 7 covers regular lines of 250 km or more and occasional trips, not a town bus.
**Not automatic.** A conviction does not decide the civil claim everywhere, nor does an acquittal; the country decides. We state no general rule.
**Public law.** We found no text saying that driving a city bus *is* the exercise of a public office in Germany, nor one saying that it never is. The page leaves it open.
**Whose law?** Rome II covers claims for damage outside contract, not crimes. It is EU law, kept in the UK after 2020. Some countries follow another convention on traffic accidents. The three lands are invented.
**The limit** is § 12 of the German Road Traffic Act in force since 1 July 2026. Its base is 10 million if an automated or autonomous driving function caused the harm. It does not limit claims that rest on fault under the Civil Code. The claims are invented.`,
      viz: crashViz,
    },
  ],
};
