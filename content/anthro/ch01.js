import { ethnocentrismViz, naciremaViz, cultureViz, unspokenViz } from './ch01.viz.js';

export default {
  collection: 'anthro', chapter: 1,
  title: 'Making the familiar strange',
  summary: String.raw`Anthropology starts with a change of position. Other people’s habits make sense from inside, and your own look odd from outside. This chapter gives the basic tools: culture and its rival definitions, unspoken rules, relativism as a method, insider and outsider descriptions, comparison between societies, and explanation by function. Each tool can be tried out, on invented villages or on old and new records. The lessons also show where a tool is disputed, and where it fails.`,
  items: [
    {
      num: '1.1', kind: 'Concept', name: 'Ethnocentrism',
      deps: [], see: ['anthro-1.2', 'anthro-1.3', 'anthro-1.4'], tags: ['ethnocentrism', 'point of view', 'judgement'], credit: 'Ludwig Gumplowicz, 1879 (probably the first use in print); William Graham Sumner, 1906',
      refs: ['OpenStax §1.3 (syllabus guide; not read for this page)', 'Perspectives ch. 1 (syllabus guide; not read for this page)', 'Sumner, Folkways, 1906, sections 15–19', 'Bizumic, Who Coined the Concept of Ethnocentrism? A Brief Report, 2014', 'Herodotus 3.38, translated by G. C. Macaulay'],
      links: { sumner: 'https://www.gutenberg.org/cache/epub/24253/pg24253.txt', bizumic: 'https://jspp.psychopen.eu/index.php/jspp/article/download/4799/4799.pdf', herodotus: 'https://www.gutenberg.org/cache/epub/2707/pg2707.txt' },
      statement: String.raw`William Graham Sumner wrote in 1906 that **ethnocentrism** is “the technical name for this view of things in which one’s own group is the center of everything, and all others are scaled and rated with reference to it”. The sentence has two parts.
(a) **The own group is the measure.** Describe a way of life by twelve yes/no habits. From home $h$, the place $x$ is as odd as the number of habits that differ:
$$d(h,x)=\#\{\,i : h_i\ne x_i\,\}$$
So $d(h,h)=0$, and $d(h,x)=d(x,h)$. Every home is normal to itself, and oddness is mutual.
(b) **The own group is rated best.** Let $w_h$ be what $h$ makes of each difference:
$$r_h(x)=w_h\,d(h,x)$$
Only if $w_h<0$ does $h$ look down on all who differ. The distance is shared; the contempt need not be.`,
      idea: String.raw`Nobody can look from nowhere, so part (a) happens to every reader. It becomes ethnocentrism in Sumner’s sense when the rating is added. Sumner’s own account goes on to pride, vanity and contempt.
Ludwig Gumplowicz set ethnocentrism beside two older “delusions”: that the Earth is the centre of the world, and that humans are. The picture is the same. Move the centre, and every distance changes, although no place has moved.
The observation is far older than the word. Herodotus, a Greek writer of the fifth century BC, says that every people, asked to choose the best customs, would choose its own: “thus all think that their own customs are by far the best”.
Judgement hides best in small words. *Still*, *even* and *refuse* tell nothing that was seen. They tell where the writer stands. A good test is to turn the sentence round and read it about yourself.`,
      caption: String.raw`**Move the home:** choose Fir, then Oak, then You. Who looks odd each time, and does the other side count the same number? Set your own answers in the first column. Now choose Fir and switch on one household: number 7 lives further from its own village than from two others. **Add a rating:** at first everybody looks down on every difference, and all five put themselves first. Press “Nobody rates”: the distances stay, the order goes. Now let one judge admire what differs. **Words that judge:** mark the words that say more than was seen. The first sentence keeps its words. In the second and third, the marked words are put as what was seen, if we have another wording. Then read the last one as if it were about you.`,
      scope: String.raw`**Invented:** the villages Ash, Elm, Fir and Oak, their households, the sentences, and the first answers under “You”. No real people is described. The rule of one point per habit is ours. It treats shoes and children’s beds as equally important, and nobody really feels distance that way.
**Usual is not the same as all.** “Usual” here means at least five of nine households. The two facts $d(h,h)=0$ and $d(h,x)=d(x,h)$ need one usual answer per habit. Look from one house, and its own village is no longer at distance zero. Lesson 1.3 returns to the question whether a group is uniform at all.
**The rating is not measured.** We put $w_h$ in by hand to keep distance apart from contempt. That every people rates itself highest is Herodotus’s claim, not a result of this page. Herodotus supports it with a story about Greeks and Indians at the Persian court; that is a Greek writer’s story, not evidence about a community in India.
**The word.** Sumner made it known but did not coin it. Boris Bizumic (2014) found it in at least eight earlier works by Gumplowicz, the first from 1879, and in English before 1906. Bizumic calls Gumplowicz only “probably” the first user.
**Sumner’s own book** is a case of the matter. It takes examples from reports of missionaries and officials, and speaks of “nature peoples”. It also turns the word on the powerful: the “civilizing mission” claimed by Russia, France, Germany and the United States is listed as ethnocentrism too.
**The words.** Which words judge is your decision; our marks are a proposal. A word can be neutral in one place and a verdict in another.`,
      viz: ethnocentrismViz,
    },
    {
      num: '1.2', kind: 'Paper', name: 'Body Ritual among the Nacirema',
      paper: { authors: 'Horace Miner', year: 1956, title: 'Body Ritual among the Nacirema', venue: 'American Anthropologist 58 (3): 503–507', doi: '10.1525/aa.1956.58.3.02a00080' },
      introduces: [], deps: ['anthro-1.1'], see: ['anthro-1.3'], tags: ['ethnographic writing', 'satire', 'point of view'],
      refs: ['OpenStax ch. 1 (syllabus guide; not read for this page)', 'Miner 1956, read in a course reprint, not in the journal', 'JSTOR Daily, The Long Life of the Nacirema, 2023 (reports Burde 2014)', 'Burde, Social-Science Fiction, American Anthropologist 116, 2014 (not read; known from JSTOR Daily)'],
      links: { reprint: 'https://courses.lumenlearning.com/suny-readinganthology/chapter/body-ritual-among-the-nacirema-by-horace-miner/', jstorDaily: 'https://daily.jstor.org/the-long-life-of-the-nacirema' },
      statement: String.raw`In five pages Horace Miner describes the body care of a North American people, the **Nacirema**. Every house has a shrine for secret rites. Magical packets fill a chest in its wall. Once or twice a year the people let a “holy-mouth-man” work on their teeth. Read the name backwards, and you know them.
Little in the account is invented. The strangeness comes from the **frame**. We count six devices:
- everyday objects get new names
- ordinary acts get words of ritual
- what people know becomes what they “believe”
- “we” becomes “they”
- the aim is left out
- the rare case is told as the rule.
The first five only hide an answer. The sixth puts a wrong one in its place. So a text can be true sentence by sentence and still turn neighbours into exotic strangers.`,
      idea: String.raw`Lesson 1.1 moved the home. Miner moves the voice. The text takes the tone in which distant peoples were often described and points it at readers of the journal. They notice what the tone does because, for once, they know the facts.
To see through a renamed thing, do what a careful reader does with any strange report. Ask which everyday reading explains *all* its details, not only the first. A kitchen has tiled walls too, but what is done there is not private.
Then go the other way. Take a plain account and add the devices one by one. No single word lies, yet questions stop being answered: with what, what for, on what evidence? A fair description lets a stranger answer them.`,
      caption: String.raw`**Read the riddle:** go through the six things and choose for each the reading that explains all four details. Type who the people are. Then turn the names round; one of the four gives nothing backwards, so read it aloud. **Switch the devices:** switch off “the rare case as the rule”: now nothing is false. Switch off the others one at a time, and watch the answers return. **Your own morning:** switch the devices on again and type what you do each day. A small dictionary rewrites it. Which switch makes the most distance, and which could go without loss?`,
      scope: String.raw`**What was read.** Miner’s text in a course reprint, complete, but not compared with the pages of the journal. We paraphrase it. The reprint has footnotes by other hands, which are not Miner’s. The key to the things, the marks “explained” and the list of six devices are ours; Miner never gives a solution. The three scenes about teeth, coffee and the phone are ours too.
**True, but not all of it.** Some of Miner’s lines are plain exaggeration, such as cruel dentists and a people that mostly enjoys pain.
**What did it mean?** This is disputed. Many readers have taken the text as an attack on the way anthropology makes others exotic, and its last lines, a quotation from Bronislaw Malinowski about “the crudity and irrelevance of magic”, as an exposure of that attitude. Mark Burde (2014), as JSTOR Daily reports, finds this unlikely to have been the intention: Miner had quoted the same passage with approval before, and seems rather to have wanted readers to see that far-off customs are normal to those who live them. In a first version, sent to a general magazine, the joke would have pointed at the advertisements for breath mints and deodorant soap. Burde thinks that the sharper reading grew with the self-criticism of the 1960s.
**Limits.** The text takes middle-class habits as the rule and mentions poverty only in passing. It has jokes about women’s bodies, and the word “witchdoctor”; these are marks of its time. The trick needs a reader who knows bathrooms. And one difference remains: Miner’s readers could laugh and answer in print, while most peoples described in this tone could not.
**Your sentence** is rewritten by a dictionary of about a hundred entries. It does not understand grammar and will sometimes stumble.`,
      viz: naciremaViz,
    },
    {
      num: '1.3', kind: 'Concept', name: 'Culture: one word, many definitions',
      deps: ['anthro-1.1'], see: ['anthro-1.4'], tags: ['culture', 'definitions', 'coding'], credit: 'Edward B. Tylor, 1871; Ward Goodenough, 1957; Lila Abu-Lughod, 1991 (against the word)',
      refs: ['OpenStax ch. 3 (syllabus guide; not read for this page)', 'OEA: Culture (Brumann, 2026)', 'Tylor, Primitive Culture, 1871, vol. 1, ch. 1, first page', 'Goodenough 1957; Abu-Lughod 1991; Brightman 1995; Brumann 1999 (not read; known from the OEA entry)'],
      links: { openEncyclopedia: 'https://www.anthroencyclopedia.com/entry/culture', tylor: 'https://www.gutenberg.org/cache/epub/70458/pg70458.txt' },
      statement: String.raw`Anthropologists have not agreed on one definition of **culture**. Four families of answers:
- **Learned habit:** what a person has learned and not inherited.
- **Shared meaning:** what one must know or believe to act acceptably among others.
- **Whole way of life:** Tylor’s “complex whole”, from belief to law and custom.
- **Contested practice:** what people do and argue about, never quite uniform.
The last comes from critics, some of whom would rather drop the word.
Definitions can be tested on cases. Let $p_o$ be the observed share of agreeing pairs of answers, and $p_e$ the share expected by chance. Then
$$\kappa=\frac{p_o-p_e}{1-p_e}$$
is 1 for full agreement and 0 for chance. There is no right answer per case. But a definition can fail for a purpose: it may shut out what you need, let in what you do not want, or keep nothing out.`,
      idea: String.raw`In 1871 Tylor put everything “acquired by man as a member of society” into one pot. After 1945 many North American anthropologists narrowed the word to meanings and symbols. British colleagues objected that social structure, politics and economy then fall out of sight. From the 1990s critics saw another danger. Whoever speaks of *a* culture easily pictures a closed box in which everybody is alike. Defenders answered that the fact of sharing still needs a name.
Each family is a sieve with other holes. A tax form carries little feeling, but it is made, shared and argued about. Biting one’s nails may be learned, yet nobody need share it. Such cases show where two sieves differ.
The third question is the hardest. If no case could ever be kept out, the word sorts nothing.`,
      caption: String.raw`**Sort twenty cases:** the table starts with our example, not with a solution. Walk through the cases and change what you see otherwise. An orange mark shows where the four definitions disagree. Which two are closest, and does that change with your answers? The fifth column is for cases where you would rather avoid the word. **Build a definition:** it starts with two tests, learned and shared. Which cases do you miss? Drop “learned”. One case is still wrong by our wishes: are two friends a group? Set your own wishes. Then switch every test off and read the third question.`,
      scope: String.raw`**Judgements, not facts.** The answers in the table, the five properties behind each case and our wishes are those of one coder, made for this page. In our coding, learned habit covers 14 cases, shared meaning 12, whole way of life 14 and contested practice 9 of 20. All four agree on 8, and $\kappa=0.32$. Other coders and other cases give other numbers. That is the point of recoding.
**The four names are families.** They are labels for groups of views and not quotations. “Contested practice” in particular is our short name for a critique and not a definition offered by its best-known voice, Lila Abu-Lughod, who in 1991 called for “writing against culture”. Robert Brightman (1995) and Christoph Brumann (1999) replied that older anthropology had never held the crude view attacked.
**Tylor** wrote of “Culture or Civilization” in the singular. For Tylor it had stages, on which peoples were ranked; that ladder has been given up.
**Animals.** Brumann’s entry in the Open Encyclopedia uses “socially shared components of human thought, feeling, and behaviour” as its working definition, and still holds that culture is not exclusive to humans. Sharing is documented for great apes, whales and songbirds. The case “monkeys wash food” stands for Japanese macaques that wash sweet potatoes. It is a doubtful one: each animal may have found it alone.
**The builder** joins tests only by “all” or “any” and counts every wrong case the same. Cases with equal properties cannot be parted, whatever the tests: the family nickname, the breakfast foods and the handshake that two friends share are alike here. To part them, a new test is needed, for example the size of the group.`,
      viz: cultureViz,
    },
    {
      num: '1.4', kind: 'Phenomenon', name: 'Unspoken rules appear when they are broken',
      deps: ['anthro-1.3'], see: ['anthro-1.1'], tags: ['norms', 'breaching', 'inference', 'queues'], credit: 'Harold Garfinkel, 1967; Milgram, Liberty, Toledo & Wackenhut, 1986',
      refs: ['OpenStax §3.3 (syllabus guide; not read for this page)', 'Garfinkel, Studies in Ethnomethodology, 1967 (not read; known from a methods course page)', 'Milgram, Liberty, Toledo & Wackenhut, J. Personality and Social Psychology 51, 1986, 683–689 (not read; known from PsyBlog and a review of queue research)'],
      links: { garfinkelReport: 'https://qualityresearchinternational.com/methodology/RRW9pt3Ethnomethodologicalexperiments.php', queueReport: 'https://www.spring.org.uk/2008/09/do-you-challenge-queue-jumpers-and-line.php', queueReview: 'https://www.scirp.org/journal/paperinformation?paperid=99238' },
      statement: String.raw`People follow many rules that nobody states. A breach makes them visible: heads turn, somebody asks what is the matter. From **which scenes** get a reaction one can infer the rule.
Take four acts, each done or not: $2^4=16$ scenes. Let a rule forbid one thing, two things together, or either of two. That gives
$$8+24+24=56$$
possible rules. An ordinary quiet scene leaves 28. Changing one act at a time leaves 4 if one act alone is wrong, but 6 if two acts are wrong only when **both are done**: then every single step stays quiet. A rule may also join an act with leaving another undone, like stepping in without asking. Then one step gets a reaction, but it looks like a one-act rule, and 4 remain.
Silence can also mean that a breach was let pass. If each queue objects with chance $p$, all of $n$ queues stay silent with chance
$$(1-p)^n$$
So one quiet scene is no proof that all is well.`,
      idea: String.raw`In the study reported from Harold Garfinkel, students behaved in their own family homes like a boarder, for 15 to 60 minutes: polite, formal, speaking only when spoken to. Families were astonished, embarrassed or angry. Many asked what was wrong. Nothing forbidden had happened. The reaction showed what everybody had taken for granted.
The reader of a scene works backwards, from reactions to a rule, and that needs contrast. Varying one act at a time is a good start. It cannot tell a rule that joins two acts from its rivals: close may be fine, and facing may be fine, but not both. For that, two things must change at once.
The best next scene is one on which the rules still standing disagree. A scene on which all of them agree teaches nothing.`,
      caption: String.raw`**Find the rule:** in the lift, switch on one act at a time and press “Try this scene” each time. Everything stays quiet: which rules are left? Choose one of them from the list as yours. Press “Go to a telling scene”, try it, and repeat until one rule is left. Did a scene contradict yours? Then show the hidden rule. Do the same in the queue: one single step gets a reaction, and still four rules fit. Then go to the meal. Last, let only 5 in 10 breaches get a reaction and start again. How much does silence count now? **Why silence misleads:** compare one intruder, two intruders, and one intruder with two buffers. How many queues must you watch before silence tells you something?`,
      scope: String.raw`**Do not try this on others.** The families in the study were mostly not amused, and 9 of 49 students could not carry it out. The three scenes here are invented so that nobody is upset.
**Invented rules.** The lift, the queue and the meal follow a hidden rule that we chose. Real rules differ by place, time, and who breaks them, and they may need more than two acts. Our 56 rules are a small world; a rule outside it would never be found. All 56 count as equally likely at the start, and a scene that breaks no rule never gets a reaction. When some breaches pass in silence, the percentages follow from these assumptions.
**Garfinkel** did not present the breaches as controlled experiments. They were a way to make the background visible. Turning them into a search with counted rules is our addition.
**The queue study** took place in New York, in 129 queues at betting shops, railway stations and elsewhere. A helper stepped in between the third and fourth person and left after a minute at most. We know it from two summaries, not from the paper. Both report that in about half of the queues anybody did anything, dirty looks included, and that about 10% of intruders were stopped by force or, in one summary, not let in. With two intruders the share rose to 91%. Only one summary gives the 5% for one intruder with two passive helpers, called buffers, standing behind. These are different arrangements and not the same breach. The curve takes 50% for “about half” and treats queues as independent and alike, which real queues are not.
**Why people stay silent** is not settled by a count. Milgram thought, as one summary has it, that whoever protests may lose their own place, and that small breaches are borne to keep the peace.`,
      viz: unspokenViz,
    },
  ],
};
