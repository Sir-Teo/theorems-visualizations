// Sport, Movement and Play, chapter 1: 1.1 to 1.4. Views in ch01.viz.js; models, cases and codings in ch01a.model.shared.js.
import { benchViz, bordersViz, fourPartsViz, rulesViz } from './ch01.viz.js';

const SEP = 'https://plato.stanford.edu/entries/sport/', REVIEW = 'https://journals.uvic.ca/index.php/pir/article/view/19772/8776', S67 = 'https://www.cambridge.org/core/journals/philosophy-of-science/article/what-is-a-game/40F5E5452EDEEDC5EF5BADB99E2225FD';
const R_SEP = 'SEP Sport §1.1 (Devine & Lopez Frias, Philosophy of Sport, Stanford Encyclopedia of Philosophy)', R_PIR = 'Maundrell 2020, review of T. Hurka (ed.), Games, Sports, and Play, Philosophy in Review 40 (4), 147–149';

export default {
  collection: 'sport', chapter: 1, title: 'What makes it a game?',
  summary: String.raw`Before anyone can win, people must agree to play. This chapter takes games apart: their goals, their rules, their fields and the spirit in which they are entered. It starts from Bernard Suits’ idea that a game is an easy thing made hard on purpose, tests it on awkward cases, and asks which rules a game can lose. Then it follows other ways of ordering play: Caillois’ four kinds, Huizinga’s marks, four families of sport, and one street game with many names. Where sport begins, which rules bind players, what games have to do with society and whether sport is an art are open questions. The reader changes single rules, judges hard cases and sees what each answer has to give up.`,
  items: [
    {
      num: '1.1', kind: 'Concept', name: 'Four parts of a game: goal, means, rules, attitude',
      deps: [], see: ['sport-1.2', 'sport-1.3'], tags: ['games', 'definition', 'rules'], credit: 'Bernard Suits, 1967 and 1978',
      refs: [R_SEP, R_PIR, 'Suits, The Grasshopper, 1978, and Hurka 2019 (not read; known from the two works above)'],
      links: { 'philosophy of sport': SEP, 'review of a volume on Suits': REVIEW },
      statement: String.raw`Bernard Suits holds that every game has four parts.
(a) A **goal** that can be described without the game: a ball in a hole, a line crossed. Winning is a second goal, and it exists only inside the game.
(b) **Means**: only some ways of reaching the goal are permitted.
(c) **Rules** that say which. They forbid at least one better way.
(d) An **attitude**: the rules are accepted just so that the activity is possible.
You are playing if all four parts are there. Take one away and, on this account, no game is left. In Suits’ own short form, “playing a game is the voluntary attempt to overcome unnecessary obstacles”.
Whether the four parts fit every game is disputed. Tag is a hard case.`,
      idea: String.raw`The parts need each other. The rules say which means are allowed. That turns an easy goal into a hard one. The attitude explains why anybody would accept a rule that only costs effort.
**Half a lap** shows it in numbers. On a 400 m track the point half a lap away is 200 m along the running line, but 112 m straight over the grass. At a steady 7 m/s that is 28.6 s against 16.0 s. The goal is reached faster by the forbidden way. Only the rule makes it a race round the track.
A wall would keep you on the same track, but then the long way is simply the best there is. Nobody has to accept anything.
“Forbidden to do better” does not mean slow or bad. Players look for the best way among those that are left.
A **working day** also has a goal, means and rules, and it may even be fun. Richard Maundrell draws the line, for markets and diplomacy, by what the rules are for: there they are meant to help; in a game they stand in the way.`,
      caption: String.raw`**Half a lap:** choose what keeps you off the grass. With “a rule of the race”, move the slider and watch the second part fail as you gain time. Go back to 0% and change your reason. The route stays the same, but the three readings of the attitude begin to part. Then try “a wall” and “nothing”. **Take one part away:** choose an activity and what is switched off. Say whether a game is left; only then do the legs show how the four-part test, as we read it, decides. The grid keeps your verdicts. Look for the activity where you and the test part: tag, perhaps, or chess.`,
      scope: String.raw`**What was read.** Suits’ book was not read for this page. His account is taken from the Stanford Encyclopedia and from Maundrell’s review of a volume edited by Thomas Hurka.
**The attitude** has three readings, which Hurka separates: you accept the rules, whatever your motive; you accept them for the activity itself; you accept them only for the difficulty. Under the first the paid professional plays. The encyclopedia puts that reading at the core of formalism. Maundrell writes that the jaded professional no longer plays “in the Suitsian sense”.
**Hard cases.** Maundrell sees no obvious goal in tag, except perhaps not being “It”, and running away is about the most efficient means. So tag is no game, or Wittgenstein was right that games share no single feature. Whether checkmate can be a goal “before the game” is our question; no source read here settles it.
**Ours:** the track example, the 25 small cases and the readings of the parts in each. The kabaddi raid follows a tutorial, not federation rules. The track is drawn with straights of 84.39 m and the usual running line 0.30 m outside a kerb of radius 36.5 m. The 112 m hold only for two points exactly opposite each other.`,
      viz: fourPartsViz,
    },
    {
      num: '1.2', kind: 'Paper', name: 'What Is a Game?',
      paper: { authors: 'Bernard Suits', year: 1967, title: 'What Is a Game?', venue: 'Philosophy of Science 34 (2): 148–156', doi: '10.1086/288138' },
      introduces: ['sport-1.1'],
      deps: ['sport-1.1'], see: ['sport-1.3', 'sport-1.4'], tags: ['games', 'definition', 'counterexamples'], credit: 'Bernard Suits, 1967',
      refs: ['Suits 1967, What Is a Game? (publisher’s abstract only)', R_SEP, R_PIR, 'Suits 1978, King, Nguyen and Hurka 2019, Wittgenstein’s Philosophical Investigations §§66–67 (not read; known from the two works above)'],
      links: { 'the paper (abstract)': S67, 'philosophy of sport': SEP, 'review with the critics': REVIEW },
      statement: String.raw`The paper defines not “a game” but **playing** one. By its abstract, somebody plays a game who
(a) acts to bring about a specific state of affairs,
(b) uses only means that specific rules permit,
(c) under rules that leave the means “more limited in scope” than they would be without them,
(d) and accepts that limit for the sole reason that it makes such an activity possible.
In 1978 Suits changed (c): the rules must now forbid **more efficient** means in favour of less efficient ones.
**Our comparison.** Barring a better way always narrows the choice, but narrowing the choice need not bar a better way. So, with the other clauses read alike, whatever passes in 1978 passes in 1967, and not the other way round.`,
      idea: String.raw`Ludwig Wittgenstein had suggested that games are like members of a family: they resemble each other here and there, with no feature common to all. Suits answers with a definition. The way to test a definition is to look for two kinds of trouble: a case it lets in that should stay out, and a case it shuts out that should be in.
**Too much?** Climbing a mountain by a hard way passes every clause. Peter King objects that a game needs a contest. Suits never asked for one.
**Too little?** Make-believe has no plain goal. Suits calls it an “open game” whose goal is to keep going. Maundrell expects many readers to find that unsatisfactory.
**The two wordings** part over a rule that forbids only something useless. A race in which nobody may run backwards has a limit, but nothing better is barred.
Clause (d) does quiet work. A driver who keeps to the road has a goal, a limit and even a forbidden short cut. Only the reason is another one: safety.`,
      caption: String.raw`**Test bench:** choose a case and give your own verdict first. Then the case runs down two sets of gates, 1967 on the left and 1978 on the right, and stops at the first clause that fails. If you do not share our answer, pick the clause and change it; both verdicts follow. Go to “the useless rule”, where the wordings part. Then try to make a case that passes on the right and fails on the left. You cannot: a rule that bars a better way also narrows the choice, so the page changes one of these two answers with the other. **Mend the definition:** drop a clause or add King’s contest and see which cases walk in and which are thrown out. Drop the reason first; then put it back and add the contest.`,
      scope: String.raw`**What was read.** Only the abstract of the 1967 paper; the full text was not open to us. We do not know which examples it uses. None of the cases here is claimed to come from it.
**Who says what.** King, Nguyen and Hurka are reported by Maundrell’s review. “The short cut”, “the useless rule”, “the driver” and “the white stones” are our own cases, and so are the answers behind every gate. They start as our reading, and you can change them.
**Being willing.** The short form of 1978 speaks of a “voluntary attempt”. A pupil who is made to run may keep every rule and still not play, unless keeping the rules is enough.
**Cheats.** On Suits’ later account a person ready to break the rules whenever nobody looks does not play, even if the chance never comes. Critics reply that a rule-breaker then never cheats *in* a game, and that every foul would end one.
**No winner here.** A definition that disagrees with you is not thereby wrong, and neither are you. Whether “game” can be defined at all is still argued.`,
      viz: benchViz,
    },
    {
      num: '1.3', kind: 'Concept', name: 'Rules that create a game, rules that tidy it',
      deps: ['sport-1.1'], see: ['sport-1.2', 'game-4.3'], tags: ['rules', 'chess', 'football', 'kabaddi'], credit: 'Fred D’Agostino, 1981, and Graham McFee, 2004, among others',
      refs: [R_SEP, 'IFAB, Laws of the Game 2026/27: Laws 1, 3, 4, 12 and General modifications', 'FIDE Laws of Chess, from 1 January 2023: 1.4, 3.7.3, 4.3.1, 5.2.1, 8.1.1 and Appendix A', 'Tutorials Point, Kabaddi (a tutorial, not the rules of a federation)', 'D’Agostino 1981 and McFee 2004 (not read; known from the encyclopedia)'],
      links: { 'philosophy of sport': SEP, 'laws of football': 'https://downloads.theifab.com/downloads/laws-of-the-game-202627-double-pages?l=en', 'laws of chess': 'https://handbook.fide.com/chapter/E012023', 'kabaddi tutorial': 'https://www.tutorialspoint.com/kabaddi/kabaddi_tutorial.pdf' },
      statement: String.raw`Many writers divide the rules of a game.
(a) **Constitutive** rules say what counts as playing and as winning.
(b) **Regulative** rules say what follows a breach: how play restarts, who is penalised.
(c) **Rules of skill** advise how to play well. They are not part of the game in this sense.
Fred D’Agostino named the attempt to sort rules into the first two kinds. Graham McFee holds that it fails: whether a rule is constitutive depends on how it is used.
**A test you can run.** Delete the rule and ask: do the legal moves or the results change? This is our test, for the stalemate rule in king and pawn against king:
$$\begin{aligned}&\text{White to move, won:}\\&76.5\%\to86.8\%.\end{aligned}$$
The game survives, but with other results.`,
      idea: String.raw`It seems easy: without goals there is no football, without matching undershirts there still is. But the tests that come to mind disagree.
**Does it change moves or results?** The size of the field does, a little. Undershirts do not.
**Do the rule makers themselves let it go?** Football’s rule makers let national associations change field size and number of players for youth, veterans, disability and grassroots football. They do not list undershirts.
So a rule may matter for play and yet be given up, or be mere order and yet be kept.
**McFee’s example:** a player who handles the ball once to stop an attack commits a foul with a price. If all players did it all the time, the game would be a different one. The same sentence has changed class.
**Chess lets us measure.** Touch-move changes no position’s value, because best play stays the same; it only makes a slip costly. Stalemate is one half-sentence, and it decides 35,874 of 331,352 positions with king and pawn against king: 35,856 turn into wins for White, 18 into wins for Black.`,
      caption: String.raw`**Sort the clauses:** put each of the twelve into a tray; “it depends” is a fair answer. Then switch on the two tests and see whether either of them sorts as you did. **Delete a rule and play:** the number on each square is the result with best play. In the first position every move draws. Let stalemate win, and winning moves appear. In the third position White wins either way. Switch stalemate back to a draw, then to a win again: only two weaker king moves turn from draw into win. In the fifth the change helps Black. Now choose the second start, keep stalemate as a win, and touch the pawn: with touch-move on you must move it, and it costs you the win. The first row of the table does not change. **Count every position:** gold marks the squares of the Black king where the rule decides. Move the pawn up the e-file, one rank at a time: with the White king on d4 the gold squares first become more, then fewer, and on the seventh rank there are none.`,
      scope: String.raw`**No agreed line.** “The game would not exist without it” is a judgement. Blind football, small teams and children’s games drop many Laws and are still called football by those who play them. That results change does not prove that a rule is constitutive, and no tray is marked wrong.
**Two replies to one problem.** If breaking a rule ended the game, every foul would end the match. One reply reads each rule as a choice: do not do it, or do it and pay. Against this, the encyclopedia notes that dangerous play is forbidden, not for sale. The other reply is the division of rules in this lesson.
**What we solved.** All positions with a White pawn on ranks 2 to 7 and two kings, without repeated positions or the 50-move claim. We count both kings anywhere that is legal, also where no real game would lead. “Stalemate wins” is even-handed: whoever leaves the rival without a move wins. Because of it Black wins 18 positions. White wins 58.1% with Black to move, and 69.4% after the change.
**Our tests** are not in the sources. The first fails for the clock, which can decide a game without changing any move. Football and kabaddi are only sorted, not simulated: we have no model of them.
**Kabaddi** clauses are from a tutorial. Rules differ between federations.`,
      viz: rulesViz,
    },
    {
      num: '1.4', kind: 'Hypothesis', name: 'Where does sport begin? (contested)',
      deps: ['sport-1.1', 'sport-1.3'], see: ['sport-1.2'], tags: ['definition', 'sport', 'law'], credit: 'Bernard Suits, 1973; Klaus V. Meier, 1988; Council of Europe, 2021',
      refs: [R_SEP, 'Council of Europe, Revised European Sports Charter, CM/Rec(2021)5, Article 2', 'R (English Bridge Union) v English Sports Council [2015] EWHC 2875 (Admin), paras 2–5', 'Court of Justice of the European Union, press release 113/17 on Case C-90/16', 'Government of India, Yogasana as a Competitive Sport (slides, 2020)', 'UNESCO, Alpinism, element 01471 (2019)', 'Suits 1973 and 1988, Meier 1988, Guttmann 1978 (not read; known from the encyclopedia)'],
      links: { 'philosophy of sport': SEP, 'European charter': 'https://rm.coe.int/recommendation-cm-rec-2021-5-on-the-revision-of-the-european-sport-cha/1680a43914', 'bridge judgment 2015': 'https://www.judiciary.uk/wp-content/uploads/2015/10/ebu_approved.pdf', 'bridge and VAT 2017': 'https://curia.europa.eu/jcms/upload/docs/application/pdf/2017-10/cp170113en.pdf', 'yogasana slides': 'https://static.pib.gov.in/WriteReadData/userfiles/presentation-%20Yogasana%20as%20a%20Competitive%20Sport.pdf', alpinism: 'https://ich.unesco.org/en/RL/alpinism-01471' },
      statement: String.raw`**The question is open.** Published borders of “sport” demand different things, and each serves its own purpose: a definition, a policy, a tax or a charity rule.
**What a border can do.** Suppose a border is a list of demands $D$, and an activity is in if its features include all of them. Let $S$ be the activities you want in. The strictest border that keeps them all demands exactly the features they share:
$$D^{*}=\bigcap_{a\in S}\text{features}(a).$$
So an activity $x$ that you want out can be kept out if and only if it lacks something that all of $S$ share:
$$D^{*}\not\subseteq\text{features}(x).$$
This is our own small argument, not a published law of sport. A border with an “or” in it escapes from it.`,
      idea: String.raw`Why must chess and a crossword puzzle go together? If alpinism, chess, football and a new ball game are all to be in, the border may demand only what they share. By our table that is one thing: skill. The crossword has it too. Any demand that would shut it out also shuts out one of the four.
**Every line leaves somebody out.** In 1973 Suits asked for a game of physical skill with a wide and stable following. Chess fails at the body, a game invented last week at the following. Klaus V. Meier replied that institutions and followers only add “color and significance”: football without them would still be sport.
**A border can move, or be crossed.** India’s sports ministry recognised a federation for *competitive* yogasana in November 2020. A contest, rules and a governing body were added to a practice that many people follow for other ends. Alpinism is on a UNESCO list as a “traditional, physical practice”; the description names no contest and no winner.`,
      caption: String.raw`**Draw your border:** switch the demands on and off. The thick green field is what your border calls sport; the dots in the table show why. Every single demand keeps at least one activity out. **Say who is in:** the arrows show our example wishes. The crossword is red: it cannot be kept out. Choose chess and press “No matter”; the crossword goes out at once. Press “Want it in” again and allow one “or”: every wish is met, at the price of two reasons. Then enter your own wishes. **Four published borders:** read the words, then follow one activity, such as chess or the Sunday walk, through all four.`,
      scope: String.raw`**The table is ours.** Which activity has which feature is our coding, with clear yes and no where life has degrees. Esports are the open one: philosophers disagree on which bodily skills they test, so you decide. Others ask whether a game that belongs to its publisher can have a governing body like the rest.
**The verdicts** under the four published borders are our readings of short quoted words, not rulings.
**The courts were careful.** In 2015 the English judge decided only that a sports council’s policy, which asks for physical activity, was lawful. The judge said that the question was not whether bridge is a sport, and noted that the International Olympic Committee recognises it as one. In 2017 the EU court ruled for one tax directive: duplicate bridge is not “sport” there, because its physical part seems negligible. It left open that bridge may be a “cultural service”.
**Later changes.** In 1988 Suits split sports into games and judged performances, such as gymnastics. Meier disagreed. Allen Guttmann made bureaucracy a mark of *modern* sport only.
**“Yoga is a sport”** and “yoga is not a sport” are both too short. What India recognised is a contest in yogasana.
**Left out:** breaking, for which we read no source.`,
      viz: bordersViz,
    },
  ],
};
