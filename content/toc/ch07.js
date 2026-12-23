// Theory of Computation, chapter 7: 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { historyViz, machineViz, programViz, verdictViz } from './ch07.viz.js';

const TURING = 'https://www.cs.virginia.edu/~robins/Turing_Paper_1936.pdf', NOTES = 'https://jeffe.cs.illinois.edu/teaching/algorithms/models/all-models.pdf', SEP = 'https://plato.stanford.edu/entries/turing-machine/', BB5 = 'https://arxiv.org/pdf/2509.12337';

export default {
  collection: 'toc', chapter: 7,
  title: 'Turing machines',
  summary: String.raw`A Turing machine has a finite table of rules and an unbounded tape that it can read, write and move along. This small model captures every method of computing that anyone has found so far. We separate machines that always answer (deciders) from those that may run for ever (recognizers), and check that extra tapes, choices or printed output change the speed but not the power. The universal machine runs any machine from its description.`,
  items: [
    {
      num: '7.1', kind: 'Definition', name: 'Turing machine',
      deps: ['toc-1.1'], see: ['toc-7.13', 'toc-3.1', 'toc-6.1'], tags: ['Turing machine', 'states', 'tape'], credit: 'Turing, 1936; Post, 1936 and 1947',
      refs: ['Sipser §3.1', 'Erickson, Models of Computation, lecture 6, sections 6.2 to 6.6', 'Turing 1936, Proc. London Math. Soc. s2-42, 230', 'De Mol, Turing Machines, Stanford Encyclopedia of Philosophy, section 1.2', 'Post 1936 and 1947, J. Symbolic Logic (not read; known from De Mol)'],
      links: { 'lecture notes': NOTES, 'history and variants': SEP, 'Turing 1936': TURING },
      statement: String.raw`A **Turing machine** has a finite set of states $Q$ with a start state $q_0$ and two different halting states, *accept* and *reject*. Its tape is a row of cells without end. Each cell holds one symbol of a finite alphabet $\Gamma$, which contains a **blank** ␣. Inputs are written with a smaller, nonempty alphabet $\Sigma$ that does not contain the blank. A table of rules
$$\begin{aligned}
\delta:\ {}&Q'\times\Gamma\\
&\to\ Q\times\Gamma\times\{L,R,S\}
\end{aligned}$$
says, for each state in $Q'$ (all but the two halting states) and each symbol under the head, which state comes next, what to write, and whether the head goes left, goes right or stays. At the start the input is on the tape, all else is blank, and the head is on the first letter.`,
      idea: String.raw`The table is finite, the tape is not. So the machine cannot count in its states, but it can leave marks.
The machine here tests whether a word is $0^n1^n$: some 0s, then equally many 1s. In state $q_0$ it marks the first unused 0 with X. In $q_1$ it runs right to the first unused 1 and marks it Y. In $q_2$ it runs back to the last X. So each round uses up one 0 and one 1. When $q_0$ finds a Y, the 0s are gone, and $q_3$ checks that no 1 is left.
For $0^n1^n$ this takes exactly $2n^2+2n+1$ steps, in every run made here.
A finite automaton cannot do this at all: it has no place to keep the count.`,
      caption: String.raw`**Step the machine:** type a word and step or play. Tape, states and table show the same rule at the same moment. Read *0→X R* as: read 0, write X, go right; *Y R*: read Y, leave it, go right. Try 0011, then 00111 and 0101. A missing arrow means reject. **Break a rule:** pick one of the eleven rules and spoil it; each tile is a word, and a click or the button runs it. The first broken rule, $q_0$ reading Y, no longer checks the end of the word, so 0101 slips through. Now let $q_2$ reading X move the other way: 001 is accepted. Then let $q_2$ reading 0 move the other way: some words get no answer. Some changes leave the rule as it was, and the page says so. Every real change of one rule gives a wrong answer, or none, on some short word.`,
      scope: String.raw`**The rules of counting.** Here the tape has no end on either side, the head may stay in place, entering *accept* is a step, and a missing rule means reject without a further step. Other texts choose differently: a tape with a left end, no staying, several accepting states. Those choices change step counts, but not which languages can be recognised or decided. A stay can be replaced by one step right and one step left.
**Testing is not proving.** The unbroken table was run on all 32,767 words of up to 14 letters and gave no wrong answer. That it is right for every word needs an argument by induction on $n$. In the second view each of the 28 real changes shows itself on a word of at most four letters. Do not rely on that: a draft in lesson 7.4 is right on every word of up to five letters and still wrong.
**History.** Turing’s own machines had no accepting state: they were built to print the digits of a number for ever (lesson 7.13). De Mol notes that today’s definition is in some respects closer to Post’s, who needed a halting state because the aim was to solve problems. To write and move in one step is still Turing’s form.`,
      viz: machineViz,
    },
    {
      num: '7.2', kind: 'Definition', name: 'Configurations and computation histories',
      deps: ['toc-7.1'], see: ['toc-7.13', 'cplx-1.1'], tags: ['configuration', 'computation history', 'local rule'], credit: 'Turing, 1936 (complete configurations)',
      refs: ['Sipser §3.1', 'Turing 1936, Proc. London Math. Soc. s2-42, p. 232', 'Erickson, Models of Computation, lecture 6, section 6.2'],
      links: { 'Turing 1936': TURING, 'lecture notes': NOTES },
      statement: String.raw`A **configuration** is everything needed to go on: the state, the symbols on the tape, and the place of the head. It is written as a finite string $u\,q\,v$: the tape reads $uv$, the state is $q$, and the head is on the first symbol of $v$. Blanks at the ends do not count. If $a,b$ are symbols and the table sends $(q,b)$ to $(r,b')$, then
$$\begin{aligned}
&u\,a\,q\,b\,v\ \Rightarrow\ u\,a\,b'\,r\,v &&\text{(right)}\\
&u\,a\,q\,b\,v\ \Rightarrow\ u\,r\,a\,b'\,v &&\text{(left)}\\
&u\,q\,b\,v\ \Rightarrow\ u\,r\,b'\,v &&\text{(stay)}.
\end{aligned}$$
A **computation history** is the list of configurations $C_0,C_1,\dots,C_t$ from the start on, each yielding the next. It is **accepting** if $C_t$ is in the accepting state. A run of $t$ steps has $t+1$ rows.`,
      idea: String.raw`Write the rows under each other. In one step the head changes one cell and moves by at most one. So what a cell holds in the next row depends only on three cells above it: the one straight above and its two neighbours. If the head is in none of the three, the symbol is copied.
This turns "is this a true history?" into many small checks. Test the first row against the input, then each cell against the three above it, then look for the accepting state in the last row. If all agree, the whole history is right, by induction from row to row. One forged cell must break a check, because the true next row is unique.
Later proofs live on this. They hide a whole computation in dominoes or in a formula, which can only compare neighbours.`,
      caption: String.raw`The coloured cell is the one being read, with the state above its letter. In the line of text the state stands in brackets, just left of that letter. **The local rule:** step through the rows and move the gold frame. The cell framed below it is what the three cells demand. Near the head something changes; far away everything is copied. **Find the forged row:** each history claims that a wrong word is accepted. It starts right, ends with *yes*, and one cell was changed on the way. No row looks wrong by itself: each one also occurs in an honest run on some word. Only two rows together show the fault. Step through the rows with the frame near the head and at the edges; then let the page compare every pair. **From far away:** lengthen the word. The head of the equal-blocks machine and of the palindrome tester sweeps to and fro; the third machine walks along one diagonal. Compare the numbers of rows.`,
      scope: String.raw`The machine is the one of lesson 7.1, except in the far view, where two others are added; they come from the first chapter of the complexity collection. The strip shows cells −1 to 7, which is all that words of six letters use. The tape is unbounded but never full: every configuration is a finite string.
**One successor.** In our convention each configuration that has not halted has exactly one next row, or none if a rule is missing. On a tape with a left end, a head that would fall off has no next row either.
**What a local check can miss.** It assumes one head per row; the first row settles that, since a true step never makes a second one. The check must cover *every* cell of a pair of rows. In the forgeries exactly one step is broken, because all rows after the change were worked out honestly from it.
Turing called the string a *complete configuration* and the changes *moves* of the machine. The formulas for the number of rows were tested on the runs drawn here. They belong to these three machines, not to the languages: another machine may be faster.`,
      viz: historyViz,
    },
    {
      num: '7.3', kind: 'Definition', name: 'Recognizable and decidable languages',
      deps: ['toc-7.1'], see: ['toc-7.13', 'toc-1.1'], tags: ['decidable', 'recognizable', 'halting', 'busy beaver'], credit: 'Radó, 1962 (the busy beaver question); the bbchallenge collaboration, 2024 (S(5))',
      refs: ['Sipser §3.1', 'Erickson, Models of Computation, lecture 6, section 6.2', 'The bbchallenge collaboration, Determination of the fifth Busy Beaver value, arXiv 2509.12337v2 (preprint)', 'mxdys, Coq-BB5 v1.0.0, Zenodo 17061968 (data, MIT licence)', 'Hamkins & Nenu, Did Turing prove the undecidability of the halting problem?, arXiv 2407.00680v3', 'Turing 1936, Proc. London Math. Soc. s2-42, 230', 'Radó 1962, Lin 1963, Brady 1983, Kleene 1952, Davis 1958 (not read; known from the two preprints)'],
      links: { 'lecture notes': NOTES, 'fifth busy beaver': BB5, 'list of machines (data)': 'https://doi.org/10.5281/zenodo.17061968', 'what Turing proved': 'https://arxiv.org/pdf/2407.00680', 'Turing 1936': TURING },
      statement: String.raw`On a given word a machine can do three things: accept, reject, or run for ever. A machine $M$ **recognizes** a language $L$ if
$$w\in L\iff M\text{ accepts }w.$$
Outside $L$ it may reject or never answer. $M$ **decides** $L$ if it accepts every word in $L$ and rejects every word outside $L$. So a decider always halts. A language is **recognizable** if some machine recognizes it, and **decidable** if some machine decides it.
Every decidable language is recognizable. The converse is false; the proof comes later, in lesson 9.6.
A long wait proves nothing: "still running after $T$ steps" is no answer. But a proof can show that a run is endless.`,
      idea: String.raw`**Exact repeat.** If state, tape and head position are the same at steps $s$ and $t$, the next steps are the same too, and so on for ever.
**Shifted repeat.** Let the head stand on a cell further right than ever before, at step $s$ and again at step $t$, in the same state. Between the two it never went left of some cell $p$. If the tape from $p$ to the head looks the same both times, only moved along by $d$ cells, then the run repeats, moved by $d$ each time. All cells ahead are blank, and what lies behind is never read. The same holds with left and right exchanged; more than half of the shifted repeats in the list below go left.
**No method for all.** Let $S(n)$ be the largest number of steps after which some $n$-state machine with two symbols halts from the blank tape. Then a run longer than $S(n)$ is endless. The known values are 1, 6, 21, 107 and 47,176,870. But a program that computed $S(n)$ for every $n$ would settle halting for every machine, and none can (lesson 9.7; not proved here).`,
      caption: String.raw`**One machine, many words:** three machines for the same language $0^n1^n$. All accept the same words, but only the first decides. Move the time limit: at 40 steps five words that will be accepted are still running, next to 28 that will never be answered. The first of the five needs one step more. **All small machines:** 5,417 machines with three states start on a blank tape. Raise the limit from 10 to 21: the last one halts, and the rest looks no different. Then switch on the two kinds of proof. The gold ones shrink to 109, and at a limit of 29 to 92. **Look at one run:** in the table, *1RB* means write 1, go right, on to state B. See why a repeat is a proof, for each kind. In the last kind neither repeat appears. In the first machine shown there, a block of $k$ ones becomes $k+1$ ones after $2k+2$ steps, for every $k$. That is a proof too.`,
      scope: String.raw`**Words.** Some texts use *reject* also for running for ever. Here it means: halts and says no. A machine that runs for ever on some words does not make its language undecidable: $0^n1^n$ has all three machines.
**The list.** It is an enumeration made by the Coq-BB5 project (data by mxdys, MIT licence). It is not every table of three states. Machines that differ only by renaming, by mirror image, or in rules never used appear once. Tables without a missing rule are left out, since they cannot halt. A machine halts when it meets a missing rule, and that step is counted. The Coq proof settles all 5,417: 1,772 halt and 3,645 never do. Our runs agree on every halting step. The two repeats were searched for by our own programs up to 2,000 steps; the last one is complete at step 29. The other 92 have a proof in Coq, not shown here.
**S(5).** Marxen and Buntrock found the machine with 47,176,870 steps in 1989. That none runs longer and still halts was proved in 2024 in the proof assistant Coq; the paper is a preprint of 2025. For six states even some single machines are open.
**Who proved what.** Turing (1936) showed that no machine can tell whether a given machine prints digits for ever, or whether it ever prints a given symbol. That is not the halting problem, though the second question is equivalent to it. Hamkins and Nenu find the halting problem itself stated and proved by Kleene (1952) and named by Davis (1958). They cite many authors who credit Turing directly, and call qualified credit reasonable.`,
      viz: verdictViz,
    },
    {
      num: '7.4', kind: 'Method', name: 'Programming Turing machines',
      deps: ['toc-7.1'], see: ['toc-7.13', 'cplx-1.1'], tags: ['programming', 'running time', 'testing', 'coding of numbers'],
      refs: ['Sipser §3.1', 'Erickson, Models of Computation, lecture 6, section 6.3 (example with an error, see the text)', 'Tables and step counts: own machines and runs'],
      links: { 'lecture notes': NOTES },
      statement: String.raw`To program a Turing machine, split the job into walks. Give each walk its own states, let **marks** on the tape remember what is done, and let the state carry one symbol at a time. Three programs, with the exact number of steps:
(a) add 1 to a binary number of $n$ digits that ends in $k$ ones: $n+2+k$;
(b) copy a word of $n$ letters behind a sign: $2(n+1)^2$;
(c) multiply $a$ by $b$, both written as rows of 1s:
$$\begin{aligned}
&a^2b^2+ab^2+4ab\\
&\quad{}+a^2+4a+b+2.
\end{aligned}$$
The formulas were checked against real runs: (a) up to 12 digits, (b) up to 10 letters, (c) for $a,b\le12$. Then **test** the table on all short words.`,
      idea: String.raw`**Adding 1.** Walk to the last digit. Turn 1s into 0s on the way back until a 0 or a blank can become 1. Long carries are rare: over all numbers of $n$ digits the mean is $n+3-2^{-n}$, about one step for the carry, although the worst case doubles the time.
**Copying.** The state remembers one letter. For each letter the head crosses the whole word and comes back, so the time grows like the square.
**Multiplying** uses copying as a part: for every 1 of $a$, copy $b$. The input has only $a+b+2$ cells, but the time grows like $a^2b^2$.
**The code of a number matters.** Written as 1s, the number $N$ needs $N$ cells; in binary about $\log_2N$. A time that looks modest against a unary input can be huge against a binary one.`,
      caption: String.raw`**Run a program:** the coloured line shows where the head is, and each colour is one part of the job. Step or play, then change the input: 1111 carries all the way. In multiplication, find the copying. Swap the two factors: same product, mostly another time (2 × 5 and 5 × 2 happen to tie). **Count the steps:** every dot is measured. The scale for multiplication is logarithmic. Move the number $N$ and compare its two codes. **Test a draft:** three tables are meant to decide $0^n1^n0^n$. In each row the words run from 00…0 on the left to 11…1 on the right. Draft 1 is right on every word of up to five letters. Test up to six. The word 001010 is accepted, because used 1s and used 0s leave the same mark. Draft 2 marks them apart but accepts without a last look. Draft 3 has no wrong answer here.`,
      scope: String.raw`**An error in print.** Jeff Erickson’s lecture notes, otherwise a clear and careful text, give a first example for $0^n1^n0^n$ as a drawing and as a table. We ran both on every word of up to 12 letters. They differ in one move. The machine of the table accepts no word at all. The machine of the drawing uses one mark for two kinds of used letters, so it accepts 001010 and 17 other wrong words, and it rejects the empty word, which belongs to the language. The notes say that a proof of correctness is a tedious exercise. Draft 1 is our own table with the same slip of the marks, not a copy. This concerns the copy linked here.
**Testing finds errors, it does not prove their absence.** Draft 3 is right on all 8,191 words of up to 12 letters. For all words one needs an argument: after each round equally many letters of the three blocks are used, and the last look checks their order.
**Counting.** Moves, stays and the step into the halting state each count one; the tape has no end on either side. On a tape with a left end, adding 1 to 111 would need a different table. Do not compare step counts of unary and binary programs on one axis: their inputs have different lengths. Multiplication here uses up its factors and leaves only the product.`,
      viz: programViz,
    },
  ],
};
