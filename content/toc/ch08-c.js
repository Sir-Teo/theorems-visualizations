// Theory of Computation, chapter 8, part c: 8.7 to 8.10. Views in ch08c.viz.js, machines in ch08c.model.shared.js, one counted table in ch08c.data.shared.js.
import { rule110Viz, lifeViz, tagViz, fractranViz } from './ch08c.viz.js';

const SIPSER = 'Sipser §3.2 (syllabus guide; not read for this page)';

export default {
  collection: 'toc', chapter: 8,
  items: [
    {
      num: '8.7', kind: 'Model', name: 'Cellular automata and Rule 110',
      deps: ['toc-7.1'], see: ['toc-7.9', 'cplx-4.12'], tags: ['cellular automata', 'universality', 'gliders'], credit: 'Conjectured by Wolfram, 1985 (Cook’s date); proved by Cook, who worked for Wolfram Research (paper of 2004); Neary & Woods, 2006 (fast simulation)',
      refs: [SIPSER, 'Cook 2004, Complex Systems 15, 1–40 (pp. 1–5, 11–18 and 36–39 read in part)', 'Neary & Woods 2006, P-completeness of cellular automaton Rule 110, BCRI preprint 04/2006 (pp. 1–4 read)', 'Wolfram 1985 (not read; known from Cook)'],
      links: { 'Cook’s proof': 'https://wpmedia.wolfram.com/sites/13/2018/02/15-1-1.pdf', 'Neary & Woods': 'https://dna.hamilton.ie/assets/dw/NearyWoodsBCRI-04-06.pdf' },
      statement: String.raw`An **elementary cellular automaton** is an endless row of cells, each 0 (drawn empty) or 1 (drawn filled). At every step all cells change at once. The new value of a cell depends on its left neighbour $\ell$, itself $c$ and its right neighbour $r$. There are 8 cases, so $2^8=256$ rules; the eight results, read as a binary number from 111 to 000, name the rule. For **Rule 110** the new value is
$$(c\lor r)\land\lnot(\ell\land c\land r).$$

*Theorem (Cook).* Rule 110 is universal in this sense. There are fixed repeating patterns for the far left and the far right, such that no algorithm can tell for every finite pattern put between them whether the whole will become periodic.

This says nothing of the kind about finitely many cells 1 in a row of 0.`,
      idea: String.raw`Rule 110 has a favourite background: the word 00010011011111, repeated. It comes back to itself after 7 steps. Small faults in it, called **gliders**, keep their shape and move. A moves 2 cells to the right in 3 steps, B moves 2 to the left in 4, C stands still.

**What a crash cannot change.** To the right of a glider the background is shifted by some number of cells against the background to its left. This number, counted up to multiples of 14, is the *width* of the glider. A crash happens in the middle. Far to the left and right nothing notices it at first, so the total shift stays the same. Widths before and after agree when divided by 14.

**How many ways to meet.** Every shift in space and time that maps the background to itself is made of $a$ whole periods of A (3 steps, 2 cells to the right) and $b$ whole periods of B (4 steps, 2 cells to the left). So each period can be written as a pair $(a,b)$. A is $(1,0)$ and B is $(0,1)$. C comes back after $7=3+4$ steps in the same place: it is $(1,1)$. Gliders with the pairs $(a,b)$ and $(a',b')$ can meet in $|ab'-a'b|$ different ways, by Cook’s count. For A and B this is 1. E is $(1,3)$, so for C and E it is 2.

**The proof** reads streams of gliders as data. Cook simulates a Turing machine by a tag system with deletion number 2 (8.9), that by a *cyclic* tag system, and that by crashes of gliders. The two repeating patterns supply the clock and the rules for ever.`,
      caption: String.raw`**Any rule:** start with one filled cell and Rule 110. The pattern grows to the left only. Tap the eight results, or move the slider, and type other start cells. Rule 124 is the mirror image. No rule beats one cell per step. **One glider:** we lay row 0, moved by $d$ cells, over the row $p$ steps later. For A, $p=3$ and $d=2$ fit. Change one of them: red cells appear. The map does this for every $p$ and $d$: the stronger the red, the more cells differ. Choose B and press *next row that fits*. The green dots, where nothing differs, lie on one line through the origin: along it $d/p$ is always the speed. In the pale fields without a dot the background fits, but not the glider. **Two gliders meet:** take A and B, then C and E, and there move *way to meet*. The products change; the widths always add up to the same rest.`,
      scope: String.raw`**What is computed here.** All rows are exact: the picture of one rule holds the whole cone that the start can influence, and for gliders the cut edges are kept out of sight. We found the gliders by a search for faults between two pieces of background, and measured their periods. They equal those printed by Cook. In the third picture the pieces that come out are cut out, put alone into fresh background and named by their period and width. “Two A” means a tight group with the speed of A and twice its width. Ē and B̄ are Cook’s names for two further gliders: Ē moves 8 cells to the left in 30 steps, B̄ moves 6 to the left in 12. C₂ and D₂ move like C and D but have the widths 3 and 5 instead of 9 and 11.

**What is not shown.** The crashes above are not a computer. We did not rebuild Cook’s blocks of gliders.

**Speed.** Cook’s route was exponentially slow, because the tag systems used then wrote numbers in unary. Neary and Woods made it polynomial, by a route without that kind of tag system (8.9). They conclude that this problem is P-complete: given a start, a cell and a number of steps $t$ in unary, is the cell 1 after $t$ steps? So a very fast parallel shortcut exists only if P = NC. Most researchers doubt that, but nobody has a proof. “P-complete” does not mean “unpredictable”.

**Mirror images.** Some books draw Rule 110 the other way round. Here $\ell$ is the left neighbour, so patterns grow to the left and A moves to the right.`,
      viz: rule110Viz,
    },
    {
      num: '8.8', kind: 'Model', name: 'The Game of Life is universal',
      deps: ['toc-8.7'], see: ['toc-7.8', 'cplx-4.1'], tags: ['cellular automata', 'logic gates', 'universality'], credit: 'Conway (the game, published by Gardner in 1970); Gosper and a group at MIT (the glider gun); universality: Berlekamp, Conway & Guy, and independently Gosper; Rendell, 2000, 2010 and 2011, and Chapman, 2002 (built machines)',
      refs: [SIPSER, 'Weisstein, Game of Life, MathWorld', 'Games, life and the game of life, Plus Magazine, May 2002 (interview with Conway)', 'Rendell, A Turing Machine in Conway’s Game of Life (web page)', 'Rendell, A Universal Turing Machine in Conway’s Game of Life (web page)', 'Berlekamp, Conway & Guy 1982, Winning Ways, and Gardner’s columns (not read; known from MathWorld)'],
      links: { 'history and universality': 'https://mathworld.wolfram.com/GameofLife.html', 'Conway’s recollections': 'https://plus.maths.org/games-life-and-game-life', 'Rendell’s Turing machine': 'http://rendell-attic.org/gol/tm.htm', 'Rendell’s universal machine': 'http://rendell-attic.org/gol/utm/index.htm' },
      statement: String.raw`The **Game of Life** is played on an endless square grid. Each cell is alive or dead and has eight neighbours. All cells change at once:

- a dead cell with exactly 3 live neighbours becomes alive;
- a live cell with 2 or 3 live neighbours stays alive;
- every other cell is dead next.

*Theorem.* The Game of Life is universal: for every Turing machine and input there is a start pattern whose future carries out the computation.

Patterns act as wires and gates. A **glider** is a pattern of 5 cells that reappears one cell further along a diagonal every 4 generations. A **gun** sends out gliders without end. A glider that arrives is a 1, a gap in the stream is a 0.`,
      idea: String.raw`**The gun** used here has 36 live cells. After 30 generations it is back in its first form, and one glider more is under way. So the number of live cells grows without limit: 36, 41, 46, …

**The eater**, 7 cells, takes in a glider that hits it in the right lane and mends itself.

**The gate.** Let the streams of two guns cross at a right angle, timed so that two gliders wipe each other out. A glider of A gets through exactly where B has a gap. The lane of A behind the crossing carries
$$A\land\lnot B.$$
If A always sends gliders, this is $\lnot B$. From NOT and this gate all other gates can be built, for $A\land C=A\land\lnot(\lnot C)$.

**Timing decides.** A good crash of two single gliders is not enough. It must be over before the next pair arrives 30 generations later. And the next glider of B must not come within reach of the glider of A. Our table shows leads that fail for each of these reasons.

**From gates to a machine** one also needs turns, copies of signals and memory. We do not prove that part. The memory must have no limit: wires and gates of a fixed size make only a finite automaton.`,
      caption: String.raw`**A gun:** press play. The eater absorbs one glider after another. *Look closer* enlarges the place of the crash. Move the eater one cell *to the side*: the first crash breaks it. At 7 the gliders pass by. Bring it back to 0 and put a block in its place: the block breaks. **Two gliders:** move the lead and watch the crash. In the strip each square is one lead: green if nothing is left, red if something is, grey if the gliders miss each other. A dot above a green square tells how long the crash lasts. Above the dashed line it takes too long for a gun. Start one cell further apart, and most green squares are gone. **A and not B:** the words 0011 and 0101 try all four cases. The last two rows of the table should agree. Send 1111 on A. Then set the lead of gun B to 9, to 3 and to 13: each time some answers are wrong, for another reason. This is one gate, not yet a computer.`,
      scope: String.raw`**What we checked.** Every generation is computed from the rule. The bars count, for each lead, how many of the $16\times16$ pairs of four-beat words come out right on the 14 beats that can be read within 600 generations. Leads from 5 to 8 pass, and with gun B one cell further away 4 and 11. This is a test, not a proof for all words. The gaps in the streams are made by our program, which removes single gliders beside the guns. In a real circuit other gates would do that.

**“Caught” is certain, not a guess**: the whole board returns to an earlier state, so it repeats for ever.

**Who did what.** Conway offered 50 dollars, in Gardner’s column, for a pattern that grows without limit. The prize was not for universality. A group at MIT led by R. W. Gosper found the gun. In Conway’s recollection Conway’s own group already had nearly all the other parts, and within two weeks both groups had shown universality. MathWorld credits the outline of a proof to Berlekamp, Conway and Guy and independently to Gosper.

**Built machines.** Paul Rendell’s Turing machine, dated April 2000, has 3 states and 3 symbols and needs 11,040 generations for one step. Rendell’s universal machine of 2010 has 13 states and 8 symbols; a sample run takes 6,113 steps, about 116 million generations. In both patterns the tape has a fixed length; it must be built long enough for the run. In March 2011 Rendell joined on a part that keeps building new tape cells, and calls the result “truly universal”. According to MathWorld, Chapman’s register machine of 2002 has registers without a limit.

**What a picture cannot show.** One gate does not make the game universal. Life rules that look similar need not have such parts.`,
      viz: lifeViz,
    },
    {
      num: '8.9', kind: 'Model', name: 'Post tag systems',
      deps: ['toc-7.8'], see: ['toc-8.7', 'toc-7.9'], tags: ['rewriting', 'undecidability', '3x+1 problem'], credit: 'Post, 1921 (the question); Minsky, 1961 (undecidable); Cocke & Minsky, 1964, and independently Wang, 1963, and Maslov, 1964 (deletion number 2); De Mol, 2008 (the 3x+1 system); Neary & Woods, 2006 (fast simulation)',
      refs: [SIPSER, 'De Mol 2008, Tag systems and Collatz-like functions, Theoret. Comput. Sci. 390, 92–101 (preprint, pp. 1–9 read)', 'De Mol 2009, On the boundaries of solvability and unsolvability in tag systems, arXiv:0906.3329 (pp. 57–59 read)', 'Lagarias, The 3x+1 problem: an overview, arXiv:2111.02635 (section 7 read in part)', 'Wolfram 2021, After 100 years, can we finally crack Post’s problem of tag? (read in part)', 'Cocke & Minsky 1964 (abstract read)', 'Post 1943, Minsky 1961, Wang 1963, Maslov 1964 (not read; known from De Mol and Lagarias)'],
      links: { 'De Mol on 3x+1': 'https://biblio.ugent.be/publication/436211/file/6812232.pdf', 'De Mol on the limits': 'https://arxiv.org/pdf/0906.3329', 'Lagarias’s survey': 'https://arxiv.org/pdf/2111.02635', 'Wolfram’s experiments': 'https://writings.stephenwolfram.com/2021/03/after-100-years-can-we-finally-crack-posts-problem-of-tag-a-story-of-computational-irreducibility-and-more/', 'Cocke & Minsky, memo': 'https://dspace.mit.edu/handle/1721.1/6107' },
      statement: String.raw`A **tag system** has a finite alphabet, a **deletion number** $v\ge1$, and for each letter $x$ a word $P(x)$, its *production*. One step changes a word of at least $v$ letters:

- read the first letter $x$;
- delete the first $v$ letters;
- append $P(x)$ at the end.

On this page a system **halts** when fewer than $v$ letters are left. It **cycles** when an earlier word comes back: then the same words follow for ever.

*Theorem.* For $v=1$ an algorithm decides from the rules and the start word whether the system halts. For $v=2$ no algorithm does this for all systems: tag systems with $v=2$ can simulate every Turing machine.

**Post’s question** of 1921 is about one system with $v=3$:
$$0\to00,\qquad 1\to1101.$$
Is there an algorithm that decides which words halt? In a survey of 2021 this is still open.`,
      idea: String.raw`The word is a **queue**: letters enter at one end and leave at the other. A machine with one queue can do what a Turing machine does (7.8). A tag system is such a machine without any states. The surprise is that it needs none.

**How a queue without states can compute.** Look at the system with $v=2$ and
$$a\to bc,\qquad b\to a,\qquad c\to aaa.$$
Start with $n$ letters $a$. If $n$ is even, the $a$’s turn into $n/2$ pairs $bc$, and each pair into one $a$: we get $n/2$. If $n$ is odd, one letter is left over and shifts the reading by one place. Now every $c$ is read instead of every $b$, and the result has $(3n+1)/2$ letters. So the rest of a division by 2 is remembered by *which* letters are read. The even case takes $n$ steps, the odd case $n+1$.

If this system brought every word $aa\ldots a$ down to a single $a$, the $3x+1$ conjecture would be true, and conversely. Nobody knows.

**Three fates.** The next word depends only on the present one. A word met twice therefore means a cycle for ever. A run that neither halts nor repeats must grow beyond every bound, but no finite run can show this.`,
      caption: String.raw`**Edit a system:** step through the first example; it halts. Now press the two other examples. Only one production has changed by one letter, and the word comes back, or goes on growing. Edit the rules yourself. **A system that runs 3x+1:** 3 goes to 5, 8, 4, 2, 1. Move *round*: each picture leads from one row of a’s to the next (long rounds are shown in jumps). Try $n=7$, then 27. **Post’s question:** each dot is a start word; its height is the step at which it halts or an earlier word comes back. Word no. 14 with 12 letters halts after 418 steps. Lower the patience to 100: it turns red, for we gave up too early. Take 30 letters and a patience of 1,000: 72 of 1,024 words are red. Raise it to 100,000 and every word of up to 30 letters is settled.`,
      scope: String.raw`**The limits of what is known**, from the papers of De Mol and the survey of Lagarias. With $v=1$ the question is decidable (Wang; Maslov). With two letters and $v=2$ too: Post claimed it without publishing a proof, De Mol gave one. With $v=2$ and enough letters it is undecidable. With two letters and $v>2$ no answer was known in the papers we read, and Post’s system is of this kind.

**In our example of growth** we do not claim that the word grows for ever. The program stops after 300 steps.

**Which letters matter.** With $v=3$ only letters no. 1, 4, 7, … are ever read. So we set the others to 0, and words of 12 letters come in only 16 kinds.

**Counting.** From 100100100000 we count 418 steps to 00. Stephen Wolfram gives 419 for this word; that is the number of words if both ends are counted. Wolfram also calls the entry into a cycle a kind of halting. With runs of up to about 643 billion steps Wolfram found no start word that seemed to grow for ever. This settles nothing.

**The 3x+1 system** is De Mol’s, with the letters renamed; it takes $n$ to $(3n+1)/2$ in one round, not to $3n+1$. From 27 it needs 40,656 steps.

**“Slow” is out of date.** The construction of 1964 made simulations exponentially slow. Neary and Woods showed that tag systems with $v=2$ simulate Turing machines in polynomial time; we know this from De Mol’s paper of 2009. For Rule 110 (8.7) they took another way: they left out the tag system with $v=2$ and went through *clockwise* Turing machines and cyclic tag systems.`,
      viz: tagViz,
    },
    {
      num: '8.10', kind: 'Model', name: 'Fractran',
      deps: ['toc-8.1'], see: ['toc-8.9'], tags: ['register machines', 'primes', 'universality'], credit: 'Conway, 1987',
      refs: [SIPSER, 'OEIS A007542, successive integers produced by Conway’s PRIMEGAME', 'OEIS A007547, number of steps to the n-th prime', 'FRACTRAN, Wikipedia (secondary)', 'Lagarias, The 3x+1 problem: an overview, arXiv:2111.02635 (section 6)', 'Conway 1987, FRACTRAN: a simple universal programming language for arithmetic (not read; known from OEIS, Wikipedia and Lagarias)'],
      links: { 'the numbers (OEIS)': 'https://oeis.org/A007542', 'the step counts (OEIS)': 'https://oeis.org/A007547', 'both lists of fractions': 'https://en.wikipedia.org/wiki/FRACTRAN', 'Lagarias’s survey': 'https://arxiv.org/pdf/2111.02635' },
      statement: String.raw`A **Fractran** program is a finite list of positive fractions $f_1,f_2,\ldots,f_k$, in a fixed order. It works on one whole number $N>0$. One step: find the **first** fraction for which $f_iN$ is a whole number, and replace $N$ by $f_iN$. If there is none, stop.

*Theorem.* Fractran can simulate every counter machine, so it is as powerful as Turing machines, if input and output are coded in exponents.

**Conway’s prime program** is
$$\begin{aligned}&\tfrac{17}{91},\tfrac{78}{85},\tfrac{19}{51},\tfrac{23}{38},\tfrac{29}{33},\tfrac{77}{29},\tfrac{95}{23},\\&\tfrac{77}{19},\tfrac{1}{17},\tfrac{11}{13},\tfrac{13}{11},\tfrac{15}{2},\tfrac{1}{7},\tfrac{55}{1}.\end{aligned}$$
Start it with $N=2$. The powers of 2 that appear **after the start** are $2^2,2^3,2^5,2^7,2^{11},\ldots$: the exponents are exactly the primes, in order.`,
      idea: String.raw`**The number is a set of registers.** Write $N=2^a3^b5^c\cdots$. The exponents are counters. Multiplying by $\tfrac{3}{2}$ takes one from $a$ and adds one to $b$. It is possible only if $a>0$: the test for zero comes free with the test for a whole number.

**Why this is universal.** Give each counter a prime and each state of a counter machine another prime. “In state $q$, add 1 to counter $p$, go to $r$” is the fraction $rp/q$. “In state $q$, take 1 from $p$ and go to $r$; if it is empty, go to $s$” is $\tfrac{r}{qp}$ followed by $\tfrac{s}{q}$. The order does the *if*. (If $r=q$ the prime would cancel; pass through a helper state.) With 8.1 every Turing machine can be simulated.

**How the primes come out.** The program tests each $n=2,3,4,\ldots$ by trial division. For $d=n-1,n-2,\ldots$ it reaches
$$5^n\,7^d\,13,$$
and subtracts $d$ again and again. If $d$ does not divide $n$, it goes on with $d-1$. If it does, the number left is $2^n\,7^{d-1}$. That is a pure power of 2 only for $d=1$, so only if no larger $d<n$ was a divisor: $n$ is prime. Otherwise the 7 is still there, and the program moves on to $n+1$.`,
      caption: String.raw`**Step a program:** the green line is the first fraction that fits; red notes say what the earlier ones lack. In the bars, red is taken away and dashed green is added. *Next trial division* jumps to the next question “does $d$ divide $n$?”, *next power of 2* to the next answer, as far as step 2,400. Then add 3 and 4, multiply them, or write your own program: 5/6 1/2 1/3 finds the smaller of two exponents. **The list of primes:** 17 comes only at step 8,102, with the variant of the list at step 8,068. The bars show the price of each candidate. Now exchange no. 12 and 13: composite exponents slip in. Exchange no. 2 and 3: every number is called prime. Exchange no. 11 and 12: no answer ever comes.`,
      scope: String.raw`**The start does not count.** $2=2^1$ is a power of 2 and 1 is not a prime. So the sentence “every power of 2 has a prime exponent” is false for the start value.

**Two lists are in use.** The one above, given by OEIS and Wikipedia as Conway’s, reaches 2, 3, 5, 7 after 19, 69, 281, 710 steps. A variant has $\tfrac{15}{14},\tfrac{15}{2}$ in place of $\tfrac{15}{2},\tfrac17$. It clears the 7s earlier and needs 19, 69, 280, 707. We could not read the paper of 1987 to see its list.

**It is not a fast way to find primes.** For the candidate $n$ with largest proper divisor $b$ we count
$$\begin{aligned}(n-1)&+(6n+2)(n-b)\\&+2\sum_{d=b}^{n-1}\Bigl\lfloor\frac nd\Bigr\rfloor+(b-1)\end{aligned}$$
steps with Conway’s list. This formula agrees with our runs for all primes up to 61; we did not prove it. For a prime it is about $6n^2$.

**What our program stores** is the exponents, never the product. The step counts are computed here; they agree with the published ones for the first ten primes. The exchange of neighbours is our experiment. Most exchanges change nothing, because the two fractions never fit at the same time in this run.

**Your own programs** may use primes up to 47. No run in the first picture goes beyond 2,400 steps. The prime program has found 2, 3, 5, 7 and 11 by then.`,
      viz: fractranViz,
    },
  ],
};
