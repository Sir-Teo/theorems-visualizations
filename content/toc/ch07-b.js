import { printViz, storeViz, tapesViz, treeViz } from './ch07b.viz.js';

const ERICKSON = 'https://jeffe.cs.illinois.edu/teaching/algorithms/models/all-models.pdf';
const SMID = 'https://cglab.ca/~michiel/TheoryOfComputation/TheoryOfComputation.pdf';
const ARORA = 'https://theory.cs.princeton.edu/complexity/book.pdf';

export default {
  collection: 'toc', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Theorem', name: 'Multitape machines equal single-tape machines',
      deps: ['toc-7.2'], see: ['toc-4.11', 'toc-6.12', 'cplx-1.6', 'cplx-1.7', 'cplx-1.13'], tags: ['multitape machine', 'simulation', 'crossing sequence', 'quadratic time'],
      credit: 'quadratic simulation: Hartmanis & Stearns, 1965; lower bound for palindromes: Hennie, 1965 (both credits as in Erickson’s notes)',
      refs: ['Sipser §3.2', 'Maheshwari & Smid, Theorem 4.3.1', 'Arora & Barak, draft of 2007, Claim 1.9 and appendix 1.A', 'Katz 2007, Lecture 5', 'Erickson, lecture 9', 'Pighizzini 2009 (introduction)', 'Williams 2025 (abstract and Theorem 1.1)', 'Hartmanis & Stearns 1965, Hennie 1965 and Hennie & Stearns 1966 (not read; known from the notes above)'],
      links: { textbook: SMID, bound: ARORA, crossing: 'https://www.cs.umd.edu/~jkatz/complexity/f05/lower_bounds.pdf', credit: ERICKSON, linear: 'https://arxiv.org/abs/0905.1271', space: 'https://arxiv.org/pdf/2502.17779' },
      statement: String.raw`A **$k$-tape machine** has one finite control and $k$ tapes, each with its own head. In one step it reads the $k$ symbols under the heads, writes $k$ symbols and moves every head by at most one cell. The number $k$ is fixed and does not grow with the input.
For every $k\ge1$ and every $k$-tape machine $M$ there is a one-tape machine $S$ that accepts the same words, rejects the same words, and runs for ever on the same words. If $M$ takes at most $T(n)$ steps on words of length $n$, with $T(n)\ge n\ge1$, then $S$ can be built to take at most
$$C\cdot T(n)^2$$
steps, where $C$ depends on $M$ but not on the word. This is an **upper bound**. Some languages do not need the square. Others do: a one-tape machine that decides palindromes over $\{0,1,\#\}$ takes at least $c\,n^2$ steps on some word of length $n$, for all large $n$ divisible by 4, with $c>0$ depending on the machine.`,
      idea: String.raw`**Upper bound.** $S$ keeps the $k$ tapes in one row, $\#\,t_1\,\#\,t_2\,\#\cdots\#$, with a dot on each symbol that has a head. To imitate one step it walks right and remembers the dotted symbols, then walks back and changes the dotted places. If a head needs a cell that is not there, $S$ pushes the rest of the row one cell to the right. After $T$ steps each tape has at most about $n+T$ used cells, so a walk costs at most a constant times $T$, and there are $T$ walks.
**Lower bound.** Take the words $x\,\#^{n/2}\,x^R$ with $|x|=n/4$; $x^R$ is $x$ backwards. Draw a line between two cells of the middle half and list the states in which the head crosses it: the **crossing sequence**. If $x\ne y$ had the same list, the left part of one run and the right part of the other would fit together, and the machine would accept the joined word, which is no palindrome. So at each line the $2^{n/4}$ words need $2^{n/4}$ different lists. There are few short lists, at most $|Q|^{t+1}$ of length up to $t$ (for at least two states), so for some $x$ every line in the middle is crossed at least a constant times $n$ times. Each step crosses one line at most: add up $n/2$ lines.`,
      caption: String.raw`**Run both:** feed in a word. The dots in the long row stand where the heads stand on the separate tapes below it. (For palindromes, O and I are a 0 and a 1 with a mark for the first cell.) Press “next simulated step”: steps tend to cost more moves as the row grows.
**Count the cost:** move $n$. The imitation settles near a multiple of $T^2$ for all three languages. The hand-made machine does so only for palindromes and aⁿbⁿcⁿ. For 0*1* it needs just $T$ steps: there the square belongs to the method, not to the language.
**Why n² can be needed:** the fast machine looks only at the two outer pairs. The red rows have the same list as your $x$. Join the left part of your $x$ to the right part of such a word: the machine accepts, yet the joined word is no palindrome. Move $x$ and the line. Then take the correct machine: 16 words, 16 different lists, nothing to join. It pays with many more crossings.`,
      scope: String.raw`Tapes run without end both ways; the move into the accepting state counts as a step. The one-tape machine is a real one, generated from the table of the other: it reads, writes and moves one cell at a time, and the moves that set up the frame are counted. Its counts are ours. Another layout has another constant; interleaving the tapes avoids the pushing. On words of length 96 we counted 28 590 moves for 100 steps (aⁿbⁿcⁿ), 95 357 for 290 (a word of zeros) and 19 313 for 97 (0*1*, second tape unused). We tested the machines on all 3280 words over a, b, c up to length 7 and all 2047 over 0, 1 up to length 10.
The 16 short words illustrate the lower bound and prove nothing: the theorem is about **every** one-tape machine, and about some word of each length, not each word.
For aⁿbⁿcⁿ our hand-made machine is quadratic, but we do not claim that every one must be. Not linear, though: Pighizzini reports Hennie’s theorem that one-tape machines running in linear time accept only regular languages. With **two** tapes the loss is only of order $T\log T$ (Hennie and Stearns, 1966; proof idea in Arora and Barak); we have not run that machine. In 2025 Williams showed that time $t(n)\ge n$ on many tapes fits into space $O(\sqrt{t\log t})$.`,
      viz: tapesViz,
    },
    {
      num: '7.6', kind: 'Theorem', name: 'Nondeterministic machines equal deterministic ones',
      deps: ['toc-7.5'], see: ['toc-3.1', 'toc-3.3', 'toc-3.12', 'cplx-1.5', 'toc-7.13'], tags: ['nondeterminism', 'breadth-first search', 'computation tree'],
      refs: ['Sipser §3.2', 'Erickson, lecture 9, §§9.1–9.5', 'Turing 1936, §2 and the footnote on p. 252', 'Arora & Barak, draft of 2007'],
      links: { proof: ERICKSON, turing: 'https://www.cs.virginia.edu/~robins/Turing_Paper_1936.pdf', complexity: ARORA },
      statement: String.raw`A **nondeterministic** Turing machine $N$ may have several rules for one state and symbol, but only finitely many. Its runs on a word $w$ form a tree. $N$ **accepts** $w$ if at least one branch accepts, even if others run for ever. $N$ **rejects** $w$ if every branch stops without accepting. If there is an endless branch and no accepting one, it does neither.
For every such $N$ there is a deterministic machine $D$ that accepts the same words and rejects the same words. Suppose each step has at most $r\ge2$ choices and every branch on $w$ stops within $t\ge1$ steps. Then a $D$ with three tapes needs at most
$$O(t\,r^{\,t})$$
steps, with a constant that depends on $N$ but not on $w$. That is the cost of **this** method, not a proof that so much is necessary.`,
      idea: String.raw`Number the choices at each step $1,\dots,r$. A string over these digits is an **address**: it says which way to go from the root. $D$ keeps the word safe on tape 1. On tape 3 it writes the addresses in order of length, 1, 2, 11, 12, 21, 22, 111, … For each it replays that one run from the start on tape 2, and wipes the tape afterwards. It copies only as many letters of the word as the address has digits, since a run of $d$ steps can read no more. If some branch accepts at depth $d$, its address has length $d$, and only finitely many come before it, so $D$ gets there. If at some length no address leads to a live run, all branches have stopped, and $D$ rejects. By 7.5 one tape is enough.
Depth-first search follows one branch to its end before trying the next. If a branch has no end, the search never returns, even when a neighbour accepts after five steps.
There are $r^d$ addresses of length $d$; replaying each from the start costs $d$ steps, and the copying, wiping and rewinding for it only a constant times $d$ more. For $r=2$, all addresses up to length 5 take 258 replayed steps, up to length 10 they take 18 434.`,
      caption: String.raw`The machine accepts if some 1 has another 1 exactly three cells to its right. Reading a 1, it may walk on (choice 1) or pick this 1 and check it (choice 2).
**Search the tree:** step through the addresses; for 0101100 the 39th accepts, after 70 replayed steps. Choose “depth first”: here it tries only 17 steps. Now let one branch never stop: the same words are accepted, but depth-first search is lost in it, while the addresses still find the answer. Then type 0000: no branch accepts and one never stops.
**How it grows:** let each step move left or right. Branches double, yet many meet in the same configuration, and few are different. Let each step write a digit and none ever meet.`,
      scope: String.raw`**What it is not.** Nondeterminism is not chance: no branch has a probability, and one accepting branch out of a million is enough. It is not parallel or quantum hardware either. It is a way to define which words are accepted.
**What is counted.** The numbers here count only steps of $N$ that are tried or replayed. Copying letters, writing the next address, wiping, rewinding and, in depth-first search, undoing steps come on top.
**Merging.** Different addresses can lead to one configuration, so counting addresses overstates how many configurations there are. For the word 1110000000 the method tries 4094 addresses, although never more than 4 branches are alive at once. Remembering configurations already seen saves this work, but costs memory, and does not help when all differ.
**What is known and what is open.** No general simulation with less than exponential cost is known. Whether machines that are nondeterministic and take polynomial time always have deterministic equals that take polynomial time is the question P versus NP. Even the answer “no” would not by itself show that exponential time is needed.
**History.** Turing’s paper of 1936 names “choice machines”, whose open choices are made by an external operator, and in a footnote replaces one by an automatic machine that goes through all sequences of two-way choices. Turing did not use them to define languages. We have read no source on who first did.
Both machines were run on all 255 words up to length 7. Pictures stop at addresses of length 8.`,
      viz: treeViz,
    },
    {
      num: '7.7', kind: 'Theorem', name: 'Recognizable equals enumerable',
      deps: ['toc-7.3', 'toc-1.3'], see: ['toc-1.4', 'toc-7.6', 'toc-7.13'], tags: ['enumerator', 'dovetailing', 'recognizable language'],
      refs: ['Sipser §3.2', 'Maheshwari & Smid, Definition 5.5.1 and Theorem 5.5.2'],
      links: { proof: SMID },
      statement: String.raw`An **enumerator** is a Turing machine with a printer. It starts without input and now and then prints a string; it may run for ever, print in any order, and print a string many times. It enumerates the set of all strings it ever prints.
A language $L$ is **recognizable** (7.3) **if and only if** some enumerator enumerates exactly $L$.
From a recogniser $M$: let $s_1,s_2,s_3,\dots$ be all strings in length order (1.3). In round $n=1,2,3,\dots$ run $M$ on each of $s_1,\dots,s_n$ for $n$ steps, and print those it accepts. If $M$ accepts $s_i$ after $m$ steps, $s_i$ is first printed in round
$$\max(i,m).$$
An infinite language is moreover **decidable** exactly when some enumerator prints it in length order.`,
      idea: String.raw`**From printer to recogniser.** Given $w$, start the enumerator and compare every printed string with $w$. Accept when it comes. If it never comes, this runs for ever, which a recogniser may do.
**From recogniser to printer.** The obvious way fails: run $M$ on $s_1$ until it stops, then on $s_2$, and so on. The first run that never stops blocks all later ones, and nobody can tell in advance which run that is. Rounds avoid the trap. No run is ever trusted to stop; each gets a finite number of steps, and more in every round. This is called **dovetailing**.
**Why the order matters.** Suppose an infinite language is printed in length order. To decide $w$, wait until $w$ is printed or something later in the order is. One of the two must happen, so the answer always comes. Conversely, a decider can test $s_1,s_2,\dots$ one after another. So a language that is recognizable but not decidable can never be printed in length order. (A finite language is always decidable.)`,
      caption: String.raw`The machine reads $w$ as the number $i$ with binary form $1w$; then $i$ is also the place of $w$ in length order. It halves even numbers, replaces odd $i$ by $5i+1$, and accepts when it meets 1.
**Rounds:** play. String 3 (written 1) needs 24 steps, so it is printed after strings 4, 8 and 16. Row 5 is proved endless, since the number 13 comes back; row 7 is only “not finished”.
**One after another:** raise the steps. The red method starts well, then stays with string 5 for good.
**Ask the printer:** ask for place 3 with five strings printed. In rounds, later strings (teal) prove nothing: raise “printed so far” and it comes. In length order, ask for place 5: the first later string settles it.`,
      scope: String.raw`Existence is all the theorem gives: no bound says how long to wait for a string. The first ways of printing repeat strings; an enumerator that keeps a list can print each once.
**Our machine.** It is a real Turing machine with a finite table, run step by step. Among the first 128 strings it accepts 25 within 2000 steps. For 21 more the same odd number returned, with the rest of the tape blank, which proves that they never stop. For the other 82 we claim nothing: “not finished after $n$ steps” is not “never”. String 7 is still running after a million steps. We do not claim that this language is undecidable; it serves because its times are uneven. A picture of a few rounds illustrates the theorem and proves nothing.
**Costs.** Starting every run afresh in each round wastes steps; a cleverer schedule would save them, but the order would still not be the length order.
**Credit.** We have read no source that says who proved this first, so we name nobody. Maheshwari and Smid call recognizable languages “enumerable”.`,
      viz: printViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'Two stacks or a queue suffice for full power',
      deps: ['toc-7.1', 'toc-6.1', 'toc-6.6', 'toc-7.5'], see: ['toc-6.4', 'toc-6.8', 'toc-6.10'], tags: ['two-stack machine', 'queue machine', 'pushdown automaton', 'simulation'],
      refs: ['Sipser §3.2', 'Erickson, §8.2 (a sketch)', '“Queue automaton”, Wikipedia, 11 September 2026', 'De Mol 2009', 'Kozen, Automata and Computability, pp. 368–370 (not read; cited there)'],
      links: { stacks: ERICKSON, queue: 'https://en.wikipedia.org/wiki/Queue_automaton', tag: 'https://arxiv.org/pdf/0906.3329' },
      statement: String.raw`Take a machine with a finite control and, instead of a tape, one of these stores. On a **stack** it can push a symbol, or pop the top one. In a **queue** it can add a symbol at the back, or remove the one at the front. It can tell when the store is empty.
(a) For every Turing machine there is a deterministic machine with **two stacks** that accepts and rejects the same words. If the word already stands on one stack, each Turing step costs at most four pushes and pops.
(b) The same is true of **one queue**. Here a Turing step may cost a full turn of the queue.
(c) **One stack** is not enough. No pushdown automaton (6.1), deterministic or not, accepts
$$\{a^nb^nc^n:n\ge0\},$$
which a simple Turing machine decides.
Conversely, a Turing machine with a few tapes can imitate such stacks and queues, so none of them goes beyond it.`,
      idea: String.raw`**Two stacks.** Cut the tape at the head. The left stack holds the cells to the left of the head, the nearest on top. The right stack holds the head’s cell and all cells to its right, the head’s cell on top. A move to the right pops one symbol, changes it, and pushes it on the left stack. A move to the left puts the changed symbol back and carries one more across. An empty stack stands for endless blanks.
**One queue.** Bend the tape into a ring that can turn only one way. The control holds the symbol under the head, and a sign \$ marks where the two ends of the tape meet. A move to the right turns the ring by one place. A move to the left must go all the way round: the control adds a mark @ and passes every symbol from front to back, always one behind, until @ comes out.
**One stack.** To compare the $a$’s with the $b$’s, it must pop what it stored. When the $c$’s come, the count is gone. That is the picture; the proof for all pushdown automata is 6.6.`,
      caption: String.raw`**Two stacks:** step through. Blue cells are always on the left stack, orange ones on the right. Read a stack from its top and you read the tape outward from the cut.
**One queue:** when the machine moves right, one symbol leaves. When it moves left, watch the whole ring go round. On the plot the purple curve is steeper than the others.
**Is one stack enough?** With “a against b”, the stack is empty before the first c, so any number of c is accepted: the red column. With “b against c” the red squares lie on a diagonal. Two stacks or a queue leave the one green square.`,
      scope: String.raw`All counts are ours, from machines run step by step and tested on all 2047 words over 0, 1 up to length 10 and all 3280 over a, b, c up to length 7. For 0ⁿ1ⁿ with $n=32$: 2113 Turing steps, 6273 pushes and pops, 67 649 removals from the queue. Another queue program has another constant. Equal power hides a loss of speed: a turn costs as much as the tape is long.
**Loading.** The word is taken to be in the store at the start. Reading it from an input tape onto the left stack and then moving it over to the right takes three operations per letter.
**What is proved here.** The two one-stack machines shown are only two examples. That no other can work follows from 6.6, not from the picture. Accepting too much is one way to fail; a machine could also accept too little. Giving one stack a way to move its bottom symbol to the top would make it more than a stack.
**Sources.** Erickson’s section on two stacks is an unfinished note; we filled in the case of an empty stack. For the queue we found no open textbook proof and used an encyclopedia article, together with our own machine.
**Related.** Post studied systems in the 1920s that read at one end of a word and write at the other, now called tag systems. De Mol reports that Minsky showed about forty years later that they can compute anything a Turing machine can. They have their own lesson, 8.9; two counters have 8.1.`,
      viz: storeViz,
    },
  ],
};
