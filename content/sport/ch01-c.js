// Sport, Movement and Play, chapter 1, part c: 1.9 to 1.11. Views in ch01c.viz.js, models in ch01c.model.shared.js, our own Atlas counts in ch01c.data.shared.js.
import { hopscotchViz, atlasViz, artViz } from './ch01c.viz.js';

const SEP = 'https://plato.stanford.edu/entries/sport/', DPLACE = 'https://raw.githubusercontent.com/D-PLACE/dplace-dataset-ea/main/cldf/';

export default {
  collection: 'sport', chapter: 1,
  items: [
    {
      num: '1.9', kind: 'Concept', name: 'Hopscotch: one skeleton, many street games',
      deps: ['sport-1.3'], see: ['graph-1.1.1b'], tags: ['hopscotch', 'street games', 'graphs'], credit: 'Plans and rules collected by A. B. Gomme, 1894',
      refs: ['Opie & Opie, Children’s Games with Things', 'Opie & Opie 1997 (syllabus guide; not read for this page)', 'Gomme 1894, The Traditional Games of England, Scotland, and Ireland, vol. 1, article “Hop-scotch”', 'Schädler 2021, Some Misconceptions About Ancient Roman Games, Board Game Studies Journal 15, pp. 84–86', 'Bolton 1901, Hop-Scotch Diagrams, Journal of American Folk-Lore 14, p. 314', 'Wikipedia, “Hopscotch” (for the names and the capture rule; the page asks for better sources)'],
      links: { 'Gomme (1894)': 'https://www.gutenberg.org/cache/epub/41727/pg41727.txt', 'Schädler (2021)': 'https://reference-global.com/download/article/10.2478/bgs-2021-0004.pdf', 'Bolton (1901)': 'https://archive.org/download/jstor-533360/533360_djvu.txt', 'names and variants': 'https://en.wikipedia.org/wiki/Hopscotch' },
      statement: String.raw`Forget how a chalk plan looks and keep two things: the numbered **beds**, and which beds share a side. That net is the plan’s **skeleton**. Stretching or bending the plan leaves it alone, and the hops with it, as long as no new beds come to touch. Joining, cutting or renumbering beds changes the hops.

But hopscotch has no single skeleton. A column, a round and a square cut in four are different nets. And the net is not the whole game: rules for feet, stone and turning count too.

In some games a player wins a bed and others must clear it. If a hop clears at most $r$ owned beds, a column stays open exactly when no $r+1$ owned beds are neighbours. The open ways to own beds in a column of $n$ then follow
$$a_n=a_{n-1}+\dots+a_{n-r-1},$$
with $a_n=2^n$ for $0\le n\le r$.`,
      idea: String.raw`**Why bending is harmless, until the ends meet.** A hop needs to know only which bed comes next. A straight or curved path of eight beds answers alike. So does a coil whose turns stay apart. Where the turns of a spiral share a chalk line, new sides are added. When the last bed touches the first, one shared side is added. The greatest distance drops from 7 sides to 4, and a player can leave where they came in.

**Why numbers matter.** The same eight beds, numbered from end to end, ask for a leap over six beds at the first step in an open column.

**Why the recurrence holds.** Look at the end of the column: 0, 1, …, $r$ owned beds, and before them a free one. Each case leaves a shorter column. For $r=1$ this gives 1, 2, 3, 5, 8, 13, 21, 34, 55.

**Names and plans.** Encyclopedia pages list marelle in France, rayuela in Spain and Argentina, amarelinha in Brazil, piko in the Philippines, tiào fángzi (“jumping houses”) in China, engklek in Java and tumatu in Ghana. Each place has many plans. We found no good source for a national one, so the page draws printed plans only.`,
      caption: String.raw`**Hop seven old plans:** press *hop on* and follow the feet on the chalk and in the net. In the net, height is the number of sides between a bed and bed 1. Compare Figs. 1 to 4, all from one Kent village. In Figs. 7, 8 and 10 look for red: there the count crosses a corner, so the numbers and not the sides give the path. **Bend a column:** drag the bend slowly to 99%, then to 100%, and watch the bars. Change the width of the beds: the bars stay. Open the ring again, below 100%, and set the numbers to *from end to end*: the first step now crosses 7 sides. **Own a bed:** say first how many owned beds close the way. Press *every other bed*, then *next pair of neighbours*. Four spread beds leave the way open for $r=1$, two neighbours close it. Then try the round, and let hops clear more. You can also tap a bed.`,
      scope: String.raw`**Which plans.** Gomme printed ten; we redrew the seven that are numbered. Fig. 5 (Suffolk), Fig. 6 (Dublin) and Fig. 9 (London) have no numbers. Rules were printed for five plans; for Figs. 7 and 10 we simply follow the numbers. A shared corner does not count as a shared side: in Figs. 2 and 8 all four triangles also meet in one point.

**The capture game** is our simplification. Wikipedia describes it for piko, on cross or figure plans, and for the French escargot, on a spiral. We assume that a hop may also start or end outside the column. On the round we let the player go lap after lap, so beds 8 and 1 are neighbours.

**Age.** Schädler finds “not the slightest evidence” of hopscotch before the 16th century, and no such diagram on the Roman Forum. Gomme had passed on a report of plans there, and Crombie’s idea that the plan shows the soul’s way to heaven. Schädler’s perhaps earliest trace is Johann Fischart, 1575. An old Buddhist text mentions stepping over squares drawn on the ground; Schädler says this is “certainly not yet hopscotch”.

**Like plans do not prove descent.** Paul Sébillot had explained the spiral plans of Breton children by sea-snails. H. C. Bolton answered in 1901 that children in Washington, D.C., drew the same spiral “with no thought of ichthyological surroundings”.`,
      viz: hopscotchViz,
    },
    {
      num: '1.10', kind: 'Paper', name: 'Games in Culture',
      paper: { authors: 'John M. Roberts, Malcolm J. Arth and Robert R. Bush', year: 1959, title: 'Games in Culture', venue: 'American Anthropologist 61 (4): 597–605', doi: '10.1525/aa.1959.61.4.02a00050' },
      introduces: [],
      deps: ['sport-1.5'], see: ['causal-1.6'], tags: ['cross-cultural comparison', 'games of strategy', 'Galton’s problem'],
      refs: ['Chick 1998', 'Chick 1998, Games in Culture Revisited, Cross-Cultural Research 32, 185–206 (read only as filed by HRAF)', 'Chick 2015, Games and Sports, in Explaining Human Culture, HRAF', 'Murdock 1962–1971, Ethnographic Atlas, corrected by Gray 1999, as distributed by D-PLACE', 'Culin 1907, Games of the North American Indians, introduction and pp. 44–45'],
      links: { 'HRAF record of the paper': 'https://hraf.yale.edu/ehc/documents/516', 'HRAF record of Chick (1998)': 'https://hraf.yale.edu/ehc/documents/171', 'Chick (2015)': 'https://hraf.yale.edu/ehc/summaries/games-and-sports', 'Atlas data (CC BY-NC 4.0)': `${DPLACE}data.csv`, 'Atlas codes': `${DPLACE}codes.csv`, 'Glottolog (CC BY 4.0)': 'https://raw.githubusercontent.com/glottolog/glottolog-cldf/master/cldf/languages.csv', 'Culin (1907)': 'https://archive.org/download/gamesofnorthamer00culirich/gamesofnorthamer00culirich_djvu.txt' },
      statement: String.raw`Roberts, Arth and Bush count as a **game** only organised play with competition, two or more sides, a way to find the winner, and agreed rules. They sort games by what mainly decides them: **physical skill**, **strategy** or **chance**. Comparing ethnographic reports, they claim that strategy games go with social complexity, and chance games with gods seen as kind, not aggressive, and possible to coerce.

We could not read their tables, so this page asks the first question of a later source, the *Ethnographic Atlas*. With $a$ of $a+b$ societies having strategy games where there are many levels of authority, and $c$ of $c+d$ where there are few,
$$Q=\frac{ad-bc}{ad+bc}$$
runs from −1 to 1; 0 means no link. Count two or more levels above the local community as many. Then for 480 societies, after one probable correction, it is 62 of 93 against 40 of 387, and $Q=0.89$.`,
      idea: String.raw`**What the paper proposed.** Games are models: a game of strategy plays out command and conflict in small. If so, people should have such games where these matter. That is a claim about where games are found. It does not show that games teach rule, nor that people without them think less strategically.

**The correction.** The Atlas file labels code 5 “strategy only” and code 4 “physical skill and chance”. As printed, 3 of 237 North American societies have games of chance. Yet Stewart Culin found dice games in all 130 tribes for which there was material, and no games of pure skill such as chess. So the two labels were probably exchanged. This is our inference. As printed, $Q$ is 0.40.

**Relatives.** The 480 societies belong to 106 language families; one family alone gives 59. Peoples inherit games and institutions together, so they are not 480 separate witnesses. Two repairs: let each family send one society, or shuffle the games codes only among relatives and see how often chance does as well.`,
      caption: String.raw`**Count the Atlas:** move the line between few and many levels, then put it back to 2. Go through the regions; a hollow mark stands on fewer than 10 societies. The link is weaker in Africa, absent in the Pacific, and North America has only eight societies with two or more levels. Now choose *chance*, *N America* and *as printed*, and compare the 3 of 237 with Culin. Set the games back to *strategy*, the labels to *exchanged* and the societies to *all*. **Related societies:** press the button a few times. The gold dot jumps, but the draws stay well above 0. On the right, the blue line lies beyond almost all shuffles. **Doubtful records:** raise the share of *random slips*: they pull $Q$ towards 0 until, at 50%, nothing is left. Under *missed games* find how one-sided the notes must have been for the link to vanish. Under *silent files* set the share to 0%: if no uncoded society had strategy games, $Q$ is 0.70. Raise the share: $Q$ falls to 0.44, then climbs back to 0.70. Both groups get the same share, and that blurs the gap most near the middle.`,
      scope: String.raw`**What was read.** Neither the paper of 1959 nor Chick’s study of 1998 was open to us. Their claims come from the records and the summary at Yale’s Human Relations Area Files (HRAF). Two more claims are filed: societies with five or more games of physical skill often have chance games, and peoples within 20 degrees of the equator tend to have fewer than five. HRAF lists the test as a comparison of raw scores and gives no significance level. Chick reports support for the first claim and for a link between chance and physical skill. Chick used Atlas codes, so our count is a cousin of that study, not an independent repeat.

**The exchange is not certain.** Code 5 also holds some Chinese groups, Thai, Javanese, Okinawans and Ancient Romans. After the exchange they have no strategy games, which is hard to believe. Counting those six as having them moves $Q$ from 0.89 to 0.92. The source has errors under either reading, and we could not open the printed codebook.

**Records are not lives.** “No games”, coded for 26 societies, may mean that nobody wrote them down. Only 486 of 1,291 societies have a games code. The levels count offices above the local community. They do not rank peoples. Neighbours borrow games too; language families do not catch that.

**Data.** Our own counts from the Atlas (Murdock; Gray; D-PLACE, CC BY-NC 4.0) and Glottolog (CC BY 4.0). No society is named; not for commercial use. Six Australian societies and three whose languages span several regions count only under *all* and *without N America*.`,
      viz: atlasViz,
    },
    {
      num: '1.11', kind: 'Hypothesis', name: 'Is sport an art? (debated)',
      deps: ['sport-1.4', 'sport-1.8'], tags: ['aesthetics', 'judging', 'ski jumping'], credit: 'James 1963 (for); Best 1974 (against); still debated',
      refs: ['SEP Sport §3.8', 'SEP is Devine & Lopez Frias, “Philosophy of Sport”, Stanford Encyclopedia of Philosophy', 'Culbertson & McFee 2017, The Best Way to Locate a Purpose in Sport, Aesthetic Investigations 1(2), pp. 191–196', 'Ryall 2018, Good Games as Athletic Beauty, pp. 1–3', 'Mumford 2013, Ways of Watching Sport (opening pages)', 'FIS, International Ski Competition Rules, Book III: Ski Jumping, edition 2008, rules 430–433', 'Olympedia, Art Competitions'],
      links: { 'Stanford Encyclopedia': SEP, 'Culbertson & McFee (2017)': 'https://aestheticinvestigations.eu/article/download/11989/13550/24575', 'Ryall (2018)': 'https://eprints.glos.ac.uk/5741/1/5741%20Ryall%20%282018%29%20Good%20games%20as%20athletic%20beauty.pdf', 'Mumford (2013)': 'https://assets.cambridge.org/97811076/47695/excerpt/9781107647695_excerpt.pdf', 'ski jumping rules (2008)': 'https://my.usskiandsnowboard.org/sites/default/files/documents/athletics/nordic/2011-12/documents/icr_jp_2008.pdf', 'art at the Olympics': 'https://www.olympedia.org/sports/ART' },
      statement: String.raw`Three questions are easily mixed. Does the **manner** of moving count in the result? Does beauty matter to you? Is sport an **art**? A yes to one is not a yes to the next.

David Best parted **purposive** sports, where the goal can be stated without saying how it is reached, from **aesthetic** ones, such as diving or skating, where it cannot. Best held that neither kind is art. Scoring can also mix the two. In the ski jumping rules of 2008, on hills with K point $K$ from 100 m to below 170 m, a jump of $d$ metres scores
$$60+1.8\,(d-K)+w\,S$$
with $w=1$, where $S$, at most 60, adds the middle three of five judges’ marks. Changing the weight $w$ slides a measured sport towards a judged one, with no border on the way.`,
      idea: String.raw`**What a weight can do.** Two jumps are level at
$$w^*=\frac{D_A-D_B}{S_B-S_A},$$
where $D$ is the distance score. If one jump is better in both, no weight above 0 turns the order. Among many jumps, a winner at weight $w$ is the first one met by a slanted line moving in from the upper right. Some good jumps are never met.

**What it cannot do.** It answers only the first question. Emily Ryall, and Leon Culbertson with Graham McFee, stress that judges mark set movements by stated criteria, not beauty as such. Culbertson and McFee add an example: a skater’s boot breaks the line of the foot, just what ballet dancers avoid. Yet they grant that success in judged sport rests in part on line and grace.

**So the third question needs arguments.** C. L. R. James saw cricket as made to be beautiful and to represent drama. Best, Paul Ziff and R. Elliott answer that winning comes first. Best adds that art is about something beyond itself, and sport is not.`,
      caption: String.raw`**Two jumps:** at $w=1$ the shorter jump B wins by 0.3 points. Lower $w$ to 0.96 and they are level: the lead crosses zero. Go lower and distance decides. Put $w$ back to 1. Let one judge give A a 20: nothing happens. Let two do it, and A wins. **Ten jumps:** each numbered dot is one jump. Move $w$ and the gold line turns; the first jump it touches from the upper right wins. Grey jumps win at no weight at all. Move the first slider towards 1, and long jumps get good marks too: the order hardly moves. **Is it art?** Accept James, then Best 1974, then Kupfer, then Vivas, Mumford and the last switch, and read the verdict each time. Then accept only what convinces you. The last line names the arguments on which your answer hangs.`,
      scope: String.raw`**The jumps are invented** and stand for nobody. The formula holds for one round. Points for wind and gate, used today, are not in the text of 2008 that we read. From a K point of 170 m a metre was worth 1.2 points. That a judge gives at most 20 follows from the maximum of 60 for three marks. The weight $w$ is our addition.

**The argument map** uses one rule of ours: an accepted argument falls when an accepted one that still stands answers it. The claim stands if a reason stands and no objection does. Real debate weighs reasons; the map only shows what hangs on what. Accepting everything gives no neutral result: whoever answers last wins. The page takes no side.

**Who says what.** Best’s papers, James’s book and the works of Vivas, Ziff, Elliott, Kupfer and Krein were not read; we follow the Stanford Encyclopedia (SEP), Ryall, and Culbertson and McFee. For art SEP also names Wertz, Gumbrecht and Welsch. Tim Elcombe argues like Krein. That sport has two aims is Kupfer’s middle position, not a claim that it is art; setting it against Best is our arrangement. So is giving Mumford’s purist the task of answering Vivas. The reason from judged sports is ours, put there to be tested: no author we read argues it, and Best, who drew the distinction, denied that it makes them art. Best’s point that art is about something beyond itself (1978) comes through Culbertson and McFee; SEP gives the same point without a name.

**Art at the Games.** From 1912 to 1948 the Olympics gave medals for art works on sporting themes; 1952 had an unofficial contest. That joined art *to* sport. It does not settle whether sport *is* art.`,
      viz: artViz,
    },
  ],
};
