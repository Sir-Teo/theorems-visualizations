// Theory of Computation, chapter 7, part c: 7.9 to 7.12. Views in ch07c.viz.js, machines in ch07c.model.shared.js, counted runs in ch07c.data.shared.js.
import { universalViz, ramViz, wallsViz, hierarchyViz } from './ch07c.viz.js';

const NOTES = 'https://jeffe.cs.illinois.edu/teaching/algorithms/models/all-models.pdf', JAGER = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3367686/', WIKI = 'https://en.wikipedia.org/wiki/';

export default {
  collection: 'toc', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Theorem', name: 'Universal Turing machine',
      deps: ['toc-7.2', 'toc-1.6'], see: ['toc-7.13', 'toc-7.14'], tags: ['universality', 'interpreters', 'encodings'], credit: 'Turing, 1936 (a machine that prints the sequence of any machine whose description it is given); Post, 1947 (a correction); Neary & Woods, 2009 (the 9-state, 3-symbol machine)',
      refs: ['Sipser §4.2', 'Erickson, Models of Computation, §6.8', 'De Mol, Turing Machines, Stanford Encyclopedia of Philosophy', 'Neary & Woods 2009, Fundamenta Informaticae 91, 123–144', 'Neary & Woods 2011, The complexity of small universal Turing machines: a survey', 'Smith 2020, Complex Systems 29, 1–44 (pp. 1–4 read)', 'Shannon 1956 and Rogozhin 1996 (not read; known from Neary & Woods)'],
      links: { 'lecture notes': NOTES, 'on Turing’s machine and Post’s correction': 'https://plato.stanford.edu/entries/turing-machine/', 'four small machines': 'https://mural.maynoothuniversity.ie/id/eprint/12416/1/Woods_FourSmall_2009.pdf', 'survey of small machines': 'https://arxiv.org/pdf/1110.2230', 'weakly universal machines': 'https://arxiv.org/pdf/0707.4489', 'the (2,3) machine': 'https://content.wolfram.com/sites/13/2020/03/29-1-1.pdf', 'Pratt’s objection': 'https://fomarchive.ugent.be/2007-October/012171.html', 'Smith’s answer': 'https://fomarchive.ugent.be/2007-October/012178.html' },
      statement: String.raw`Fix one way to write the table of a Turing machine $M$ and an input $w$ as a single string $\langle M,w\rangle$ over one finite alphabet. Then there is **one** machine $U$, with one fixed table, such that for every $M$ and every $w$:

- $U$ accepts $\langle M,w\rangle$ exactly when $M$ accepts $w$;
- $U$ rejects $\langle M,w\rangle$ exactly when $M$ rejects $w$.

So $U$ runs for ever exactly when $M$ does. The number of tapes, states and symbols of $U$ does not grow with $M$. What grows is only the text that $U$ reads.

Universal does not mean all-knowing. $U$ does what $M$ does; it cannot announce that $M$ will never stop.`,
      idea: String.raw`The proof is the machine. Ours has three tapes, 13 symbols (the blank included) and 24 states that have a rule (accept and reject are not counted), and its table has 77 lines, some with wildcards.

Tape 1 holds the table of $M$: for each rule its state, symbol, next state, new symbol and direction, in codes of 0 and 1. All states get codes of one length, and all symbols too. Tape 2 holds the tape of $M$, one code per cell. Tape 3 holds the state of $M$.

To make one step of $M$, $U$ runs along tape 1 and compares each rule, digit by digit, with tapes 3 and 2. At the first rule that fits it copies the new state and the new symbol, moves one block, and goes back. If no rule fits, it accepts if the state is $11\ldots1$ and rejects otherwise.

The alphabet of $M$ may be larger than that of $U$. That is why symbols need codes. For a fixed $M$ one step costs $U$ a bounded number of steps, since $U$ passes the text of $M$ and at most two blocks of tape 2.`,
      caption: String.raw`**Look inside U:** press play, or go one step of M at a time. Watch the head on tape 1 compare codes, then the new symbol appear on tape 2. Change the machine: the table on tape 1 changes, U does not. Type another input. Strike out rule 5 of 0ⁿ1ⁿ and go to the end: M can no longer pass its own marks, and U now rejects 0011. Then choose *to and fro* and go to the end: U is still running. **The price:** each bar is one step of M. Add useless rules: M takes as many steps as before, but U must read past them. **A very small U:** the head of a published machine with 9 states and 3 symbols, over its whole run of 45,077 steps. Slide through its seven productions. Then start with only the pair, and last change what counts as universal: more machines appear on the right.`,
      scope: String.raw`**Conventions.** A step is one use of a rule. A missing rule means reject. The first rule in the text belongs to the start state. $U$ gives up in our picture after 7,000 steps; “for ever” is written only where a repeated situation of $M$ proves it. We compared $U$ with direct runs on all short words, as a test; the argument above is the proof.

**Turing’s own machine** was made to print the sequence of the given machine, not to accept inputs. Post repaired a small defect in 1947. How this relates to stored programs is a matter of its own: see 7.14.

**The small machine** $U(9,3)$ does not read tables. It simulates *bi-tag systems*, a simple rewriting of words, and those can in turn simulate Turing machines. Neary and Woods show that their small machines need at most $O(t^6)$ steps for $t$ steps of a Turing machine.

**“Smallest” depends on the rules.** The green dots are the smallest known machines in a survey of 2011; we did not check for later ones. Weak machines need a tape filled with a repeated word. For the machine with 2 states and 3 symbols, Alex Smith’s proof (prize in 2007, paper in 2020) uses an endless start tape that does not repeat, and no stop. Vaughan Pratt objected that by the same reasoning a machine confined to its input, a linear bounded automaton (7.11), would become universal. Smith rejected this comparison: it feeds such an automaton an unlimited tape, which by its definition it may not have, so the assumptions contradict each other. Both messages come down to which start tapes one allows. In the standard sense, with a finite input and a stop, the machine is not universal, for it has no halting rule. For machines of 2 states and 3 symbols that do have one, Neary and Woods report in their survey that Pavlotskaya claimed, without publishing a proof, that none is universal.`,
      viz: universalViz,
    },
    {
      num: '7.10', kind: 'Model', name: 'Random-access machines',
      deps: ['toc-7.5'], see: ['toc-7.14', 'cplx-1.2'], tags: ['register machines', 'cost models', 'simulation'], credit: 'Cook & Reckhow, 1973 (this cost measure and the two bounds)',
      refs: ['Sipser §3.2', 'Cook & Reckhow 1973, J. Comput. System Sci. 7, 354–375 (pp. 354–362 read)', 'Erickson, Models of Computation, §6.7', 'Barak, Introduction to Theoretical Computer Science, ch. 8'],
      links: { 'Cook & Reckhow': 'https://www.cs.toronto.edu/~sacook/homepage/rams.pdf', 'lecture notes': NOTES, 'RAM and word size': 'https://introtcs.org/public/lec_07_other_models.html' },
      statement: String.raw`A **random-access machine** has registers $X_0,X_1,\ldots$, each holding a whole number, and a fixed program. Its instructions are: load a constant, add, subtract, copy from or to the register whose *number* stands in another register, and jump if a register is positive.

How long does a run take? **Unit cost** charges 1 per instruction. **Logarithmic cost** charges for the length of the numbers used, addresses included:
$$\ell(n)=\max\bigl(1,\lceil\log_2|n|\rceil\bigr).$$

*Theorem (Cook and Reckhow).* Let such a machine, **without multiplication**, run in time $T(n)>n$ on inputs of length $n$. Then a Turing machine with several tapes does the same work, up to a constant factor, in time
$$\begin{aligned}T(n)^2&\ \text{for logarithmic cost},\\ T(n)^3&\ \text{for unit cost}.\end{aligned}$$
Conversely, a register machine does the work of a Turing machine of time $T(n)\ge n$ at a cost of at most a constant times $T(n)\,\ell(T(n))$. So both compute the same functions, and what is polynomial for one is polynomial for the other.`,
      idea: String.raw`Our Turing machine never erases. Tape 1 holds an entry $\#$address:value for every value ever written. To read a register it searches backwards from the end; the newest entry wins. The other four tapes hold the address wanted, two operands and the result.

Why a square? Every value written has been paid for by its length, address included. So tape 1 is never longer than a constant times the logarithmic cost $T$ so far, plus the input. One instruction searches it at most twice. At most $T$ instructions, each of cost at most a constant times $T$: that is $T^2$.

With unit cost, sums of small numbers grow by at most one digit per addition. After $T$ instructions a number can be about $T$ digits long, and tape 1 about $T^2$. That gives $T^3$.

This breaks if one step may **multiply**. Squaring doubles the number of digits, so after $k$ squarings of 2 the number has $2^k+1$ digits. No Turing machine can even write it in time polynomial in $k$.`,
      caption: String.raw`**Run a program:** step through it. The orange part of tape 1 was searched for the instruction just done, the green part is new. Compare the bars: an addition costs little at the start and much later, because the tape has grown. Change $m$, the number the program starts from, then the program. **Compare the counts:** all points are counted runs. Charged one per instruction, the ratio *Turing steps ÷ T* climbs all the way, for both programs. Now charge by length: for the table it still climbs, but for the doubling program it stays between 23 and 28 up to $m=32$ and climbs only then. No constant factor is in sight in these runs. Divided by the power in the theorem, the ratio falls every time. **The trap:** move the slider. Doubling adds one digit at a time; squaring passes the 64 digits of a machine word at the sixth step.`,
      scope: String.raw`**An upper bound is not a running time.** The square and the cube hold for every program of this kind; our two programs stay well below. The counts belong to our machine with five tapes. With one tape, times can be squared again.

**Two different letters.** In the theorem $n$ is the *length* of the input. In the pictures $m$ is the number in $X_1$ itself, only about $\log_2 m$ digits long, and $T$ is the time of that one run.

**Eight runs cannot exclude a constant factor.** For the doubling program there is a reason why the ratio must grow. The entry for $X_3$ is written once, near the start of tape 1, and read in every round. So each round searches nearly the whole tape, whose length grows like $m^2$. All rounds together take about $m^3$ steps, while the cost by length is only about $m^2$.

**What we simplified.** Cook and Reckhow allow negative numbers and read their input from a tape. Our two programs never go below zero, and $m$ stands in $X_1$ at the start, free of charge. Zero is written as the empty word. The two compiled machines have 75 and 238 states that have a rule (the end states are not counted).

**Multiplication** is left out by Cook and Reckhow, who note that additions can replace it quickly. The argument about squaring is ours. The usual repair today is to charge by length, or to let words have about as many digits as the logarithm of the running time.

**Real computers** have finite memory and, taken literally, are finite automata. The model is meant for how times grow, not for any one device. Which functions can be computed does not depend on the charge.`,
      viz: ramViz,
    },
    {
      num: '7.11', kind: 'Definition', name: 'Linear bounded automata and context-sensitive languages',
      deps: ['toc-7.1'], see: ['toc-6.6', 'cplx-1.3'], tags: ['linear space', 'context-sensitive grammars', 'decidability'], credit: 'Myhill, 1960 (the deterministic machine); Landweber, 1963 (its languages are context-sensitive); Kuroda, 1964 (nondeterministic machines match context-sensitive grammars, and two open questions); Immerman, 1988, and Szelepcsényi, independently (closure under complement)',
      refs: ['Sipser §5.1', 'Zeugmann, Complexity and Cryptography, lecture 8 (slides)', 'Immerman 1988, SIAM J. Comput. 17, 935–938', 'Jäger & Rogers 2012, Phil. Trans. R. Soc. B 367, 1956–1970', 'Linear bounded automaton, Wikipedia (history and state of the two questions)', 'Myhill 1960, Landweber 1963 and Kuroda 1964 (not read; known from the Wikipedia article, Kuroda also from Immerman)', 'Szelepcsényi 1987/88 (not read; known from Immerman and Zeugmann)'],
      links: { 'machines and grammars': 'https://www-alg.ist.hokudai.ac.jp/~thomas/COCRB/cocr_lect08.pdf', 'closure under complement': 'https://people.cs.umass.edu/~immerman/pub/space.pdf', 'grammars and membership': JAGER, 'history and open question': WIKI + 'Linear_bounded_automaton', 'an unchecked claim to settle it': 'https://arxiv.org/abs/2110.05942' },
      statement: String.raw`A **linear bounded automaton** is a Turing machine, in general nondeterministic, whose input stands between two end marks. It may neither pass nor overwrite the marks. So its memory is the input itself, to be written over.

A **context-sensitive** grammar has rules that never make a word shorter. ($S\to\varepsilon$ is allowed as a special case if $S$ occurs on no right side.)

*Theorem.* A language has a context-sensitive grammar exactly when some linear bounded automaton accepts it.

*Theorem.* Whether such a machine $M$ accepts $w$ can always be decided. With $q$ states that have a rule (the end states are not counted), $g$ tape symbols and $|w|=n$ there are at most
$$q\,(n+2)\,g^{\,n}$$
configurations in which $M$ can still move.`,
      idea: String.raw`**Deciding.** The machine cannot wander off, so it can reach only finitely many configurations. A deterministic run with more steps than their number has repeated one, and from there it goes round for ever. A referee counts the steps, stops the run and answers no. For a nondeterministic machine the referee searches the finite graph of configurations for an accepting one. Take a wall away and the count is gone.

**From grammar to machine.** Write $S$ on a second track. Guess a rule and a place, apply it, repeat; accept when the track shows $w$. No rule shortens, so no form on the way to $w$ is longer than $w$. A form that does not fit is given up. The other direction lets a grammar rewrite configurations of the machine.

**Beyond a stack.** $a^nb^nc^n$ has no pushdown automaton (6.6). Between walls one crosses off an a, a b and a c, again and again. Our machine takes $4n^2+3n+2$ steps.

**The grammar** makes n a’s, then B’s and C’s in mixed order. The rule $CB\to BC$ sorts them, and small letters spread only over a sorted word.`,
      caption: String.raw`**Between the walls:** type a word or press *another word*, then play. Each row is the tape one step later; follow the golden head from wall to wall. **Why it can be decided:** the pacing machine comes back to the same configuration. Take the right wall away: now it never does. Put the wall back and try the counting machine: it stops, but only after going through all contents of its tape. For all three, the steps before a stop or a repetition stay below the red line. **A grammar, searched:** raise the longest word looked for to 12. The first two grammars give only the right words. Choose *a shorter chain* and look at word 4: replacing the swap by three small steps lets in aaabbcccc.`,
      scope: String.raw`$a^nb^nc^n$ is an easy example. A machine with a read-only input and a few counters, in space $O(\log n)$, can recognize it. It does not show how much linear bounded automata can do. Decidable does not mean quick: the bound grows exponentially, and the counting machine really needs $2^{n+2}-1$ steps.

**Several tracks** are allowed, so space $c\cdot n$ for any constant $c$ gives nothing new.

**Grammar forms.** $CB\to BC$ shortens nothing, but it is not of the strict form “replace one symbol in a fixed context”. The four-step version is. Our search tries every form up to the chosen length. It can expose a wrong grammar; it proves nothing about longer words.

**Two problems, often mixed up.** Immerman says that Kuroda raised the question of complements in 1964. It is *solved*: if a language is context-sensitive, so is its complement. Immerman’s proof counts the reachable configurations; Szelepcsényi found the result independently.

The other asks whether **deterministic** linear bounded automata accept the same languages as nondeterministic ones, that is, whether $\mathrm{DSPACE}[n]=\mathrm{NSPACE}[n]$. This question is still open according to Immerman’s paper of 1988 and to the Wikipedia article on these machines, read in December 2026. An arXiv paper, first posted in 2021, claims to settle it. We did not check that claim and found no sign that it is accepted, so nothing here rests on it.`,
      viz: wallsViz,
    },
    {
      num: '7.12', kind: 'Concept', name: 'The Chomsky hierarchy',
      deps: ['toc-7.11', 'toc-6.4', 'toc-3.9', 'toc-7.3'], see: ['toc-4.5', 'toc-6.5', 'toc-6.6', 'ling-5.8'], tags: ['language classes', 'separation', 'diagonal argument'], credit: 'Chomsky, 1956 (three kinds of language compared; often cited for the whole hierarchy)',
      refs: ['Sipser §3.3', 'Jäger & Rogers 2012, Phil. Trans. R. Soc. B 367, 1956–1970', 'Chomsky 1956, Three models for the description of language (§§3.4–3.5 read)', 'Chomsky hierarchy, Wikipedia (history)'],
      links: { 'the hierarchy refined': JAGER, 'the hierarchy’s history': WIKI + 'Chomsky_hierarchy', 'Chomsky 1956': 'https://chomsky.info/wp-content/uploads/195609-.pdf', 'step count of the five-state machine': 'https://arxiv.org/pdf/2509.12337' },
      statement: String.raw`Four kinds of grammar match four kinds of machine:

- **regular**: finite automata;
- **context-free**: nondeterministic pushdown automata;
- **context-sensitive**: linear bounded automata;
- **recognizable** (unrestricted grammars): Turing machines.

Over any alphabet with at least two letters, each class lies strictly inside the next. The **decidable** languages are not one of the four. They lie strictly between the last two:
$$\begin{aligned}\mathrm{REG}&\subsetneq\mathrm{CF}\subsetneq\mathrm{CS}\\&\subsetneq\mathrm{DEC}\subsetneq\mathrm{RE}.\end{aligned}$$
Most languages are in none of them (1.5). A region is a set of *languages*, not of words. A larger language need not lie further out.`,
      idea: String.raw`Each border needs a language on the outer side and a proof that the inner machines fail.

**Regular.** Two beginnings are different if some ending tells them apart. An automaton needs a separate state for each different beginning. For $a^nb^n$ their number has no limit (4.5).

**Context-free.** If $L$ is context-free, there is a length $p$ such that every word of $L$ with at least $p$ letters can be cut as $uvxyz$, with $vy$ not empty and $vxy$ at most $p$ long, and this holds: repeat $v$ and $y$ equally often, or leave both out, and every result is again in $L$ (6.5). For $a^nb^nc^n$, whatever $p$ is, the word $a^pb^pc^p$ has no such cut.

**Context-sensitive.** Membership is decidable (7.11). List all context-sensitive grammars and their codes. Let $D$ hold the codes of grammars that do not generate their own code. $D$ is decidable. If grammar $G$ generated $D$, the code of $G$ would be in $D$ exactly when it is not.

**Decidable.** Run a program and accept when it stops: so stopping is recognizable. That it is not decidable is Turing’s argument, met in 7.13 and proved in chapter 9.

**Recognizable.** If “never stops” were recognizable too, run both recognizers side by side: one must answer, and stopping would be decidable.`,
      caption: String.raw`**Place a language:** choose one of thirteen by its number and look at a few members and non-members. Then give it the smallest region you think holds it, with a button or by tapping the picture. Only now the gold dot shows where it belongs, and the right side shows a test at its inner border. With no. 7 move through the cuts: each fails. Place no. 4, aⁿbⁿ, and raise the size of the test: the number of different rows keeps growing. With no. 2 it stays at three. Place no. 12 and give the programs more time. **Add words to a language:** go from 1 to 4. Each language contains the one before, but the dot moves out and then in again.`,
      scope: String.raw`**The list is fixed.** No program can find the smallest region for every grammar a reader might type. The tests on the right are finite. They illustrate the proofs; they do not replace them.

**The empty word.** Context-free rules may have an empty right side, context-sensitive ones may not. A context-free language with the empty word fits only by the usual extra rule for it.

**What the picture leaves out:** deterministic and linear context-free languages, the *mildly context-sensitive* ones, and much more. With one letter only, context-free and regular languages are the same, so the alphabet matters.

**Taking words away** can also lead far out: the words $a^nb^nc^n$ for which program number $n$ stops form an undecidable part of a context-sensitive language.

**History.** In 1956 Chomsky compared three kinds of language, and two of them turned out to be incomparable: in the sections we read this is not yet the nested picture. Jäger and Rogers nevertheless cite that paper for the four levels. The Wikipedia article credits it with the general idea, and a paper by Chomsky and Schützenberger of 1963 with the modern form. We read neither that paper nor Chomsky’s of 1959, and do not say which came first with all four. Jäger and Rogers call the name “context-sensitive” historical. Where natural languages belong is not settled by this drawing; Jäger and Rogers discuss mildly context-sensitive proposals.

**The five-state machine** (the stop is not counted as a state) stops at step 47,176,870. This number is from the bbchallenge collaboration; our page runs it for at most 100,000 steps.`,
      viz: hierarchyViz,
    },
  ],
};
