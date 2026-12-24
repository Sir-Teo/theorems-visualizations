// Theory of Computation, chapter 8, part d: 8.12 to 8.14. Views in ch08d.viz.js, models in ch08d.model.shared.js, counted runs in ch08d.data.shared.js.
import { extendedViz, realViz, churchViz } from './ch08d.viz.js';

const SEP = 'https://plato.stanford.edu/entries/', ARXIV = 'https://arxiv.org/';

export default {
  collection: 'toc', chapter: 8,
  items: [
    {
      num: '8.12', kind: 'Hypothesis', name: 'Extended Church–Turing thesis',
      deps: ['toc-8.11', 'toc-7.10', 'toc-7.5'], see: ['toc-8.1', 'qinfo-6.7', 'qinfo-3.1', 'cplx-1.6'], tags: ['polynomial time', 'simulation', 'quantum computing', 'complexity'],
      credit: 'stated under this name by Andrew Yao, 2003; with probabilistic machines by Aharonov & Vazirani, 2013; Bernstein & Vazirani, 1997, speak of a modern strengthening of the thesis',
      refs: ['Sipser §3.3 (syllabus guide; not read for this page)', 'Copeland, The Church–Turing Thesis, Stanford Encyclopedia of Philosophy, §6.2', 'Kshetrimayum, Jahromi, Singh & Orús 2026, Quantum Advantage: a Tensor Network Perspective (review; parts read)', 'Pednault et al. 2019', 'Pan, Chen & Zhang 2021', 'Zhao et al. 2024, Leapfrogging Sycamore (abstract read)', 'Tindall, Fishman, Stoudenmire & Sels 2023, PRX Quantum 5, 010308 (2024); Liao et al. 2023; Patra et al. 2023, Phys. Rev. Research 6, 013326 (2024) (abstracts read)', 'Gharibyan et al. 2025 (abstract read)', 'Kremer & Dupuis 2026', 'King et al. 2025, Science 388, 199–204 (abstract read)', 'Tindall et al. 2026, Science 392, 868–872 (abstract read)', 'Google Quantum AI 2025, Nature (parts read)', 'Yao 2003; Bernstein & Vazirani 1997; Aharonov & Vazirani 2013 (not read; quoted in the encyclopedia)', 'Google 2019 and IBM 2023, both in Nature (not read; known from the review)'],
      links: { 'the thesis and its versions': SEP + 'church-turing/', 'review of quantum claims': ARXIV + 'pdf/2603.18825', 'IBM’s estimate of 2019': ARXIV + 'pdf/1910.09534', 'the run of 2021': ARXIV + 'pdf/2111.03011', 'the run of 2024': ARXIV + 'abs/2406.18889', 'first answer to IBM, June 2023': ARXIV + 'abs/2306.14887', 'second answer, August 2023': ARXIV + 'abs/2308.03082', 'third answer, September 2023': ARXIV + 'abs/2309.15642', 'Google on Willow': 'https://blog.google/technology/research/google-willow-quantum-chip/', 'echoes, Nature 2025': 'https://www.nature.com/articles/s41586-025-09526-6', 'annealing claim': ARXIV + 'abs/2403.00910', 'answer on annealing': ARXIV + 'pdf/2503.05693', 'peaked circuits': ARXIV + 'abs/2510.25838', 'answer on peaked circuits': ARXIV + 'pdf/2604.21908', 'IBM and Algorithmiq': 'https://newsroom.ibm.com/2026-07-30-ibm-and-algorithmiq-demonstrate-quantum-advantage,-establishing-a-framework-for-trusted-quantum-computation-beyond-classical-verification', 'report on that claim': 'https://cen.acs.org/physical-chemistry/computational-chemistry/quantum-advantage-ibm-proof/104/web/2026/08' },
      statement: String.raw`The Church–Turing thesis says *what* can be computed. The extended thesis adds *how fast*. It is met in two versions.

- **Deterministic** (Andrew Yao): what some hardware computes in time $T(n)$ on inputs of size $n$, a Turing machine computes in time
$$T(n)^k$$
for some fixed $k$, which may depend on the problem.
- **Probabilistic** (Aharonov and Vazirani): every *reasonable* model of computation can be simulated efficiently by a Turing machine that may toss coins.

Neither is a theorem. Both are claims about the physical world and may be false. For two *given* models a bound can be proved (7.5, 7.10).

A quantum computer would refute the thesis if it solved in polynomial time a problem that **no** classical machine solves in polynomial time. That such a problem exists is not proved.`,
      idea: String.raw`**Why a power?** A machine that imitates another has to walk about, search and copy. For each step of the first it does work that grows like the space used so far, and this is at most about $T$. So we get $T\cdot T$, or a little more. Powers may be chained: a square of a cube is still a power. Proved bounds: several tapes on one tape cost at most power 2 (7.5); a register machine without multiplication costs at most power 2 or 3, by the way of charging (7.10).

**Why “reasonable”?** Keep a number as a count in one counter that can only be lowered by 1. To tell odd from even the machine must empty it: as long as it has not met 0, it does the same for $N$ and for $N+1$. A number with $n$ binary digits can be near $2^n$. The tape machine needs $n+2$ steps.

**Why quantum machines are the challenge.** The state of $n$ qubits is a list of $2^n$ numbers. But that is the price of *one method*. A state in which left and right are only weakly tied can be kept as a chain of small tables. The size needed at a cut is the **rank** there. In our circuit each gate across the cut at most doubles it. Few layers: small tables for any $n$. Many layers: these grow exponentially as well.

**The main reason for doubt** is not a sampling test but Shor’s algorithm: a quantum circuit of polynomial size factors whole numbers, and no classical method of polynomial time is known for that.`,
      caption: String.raw`**The price of imitation:** choose a pair of machines and move the size. On these axes a power is a straight line. The three imitations by tapes stay below power 3. For the counter the local power climbs without end. **A circuit of qubits:** begin with 4 layers and 10 qubits. The numbers on the right are ranks, found from the computed state. Add layers: the ranks grow, then stop at the most that a cut allows. On the right the green line, for a fixed number of layers, runs flat below the blue one; only the dashed line, with more layers for more qubits, rises like a power of 2. **Claims and answers:** set the year to 2019 and look at case 1. The purple square is the chip. Hollow dots are estimates: 10,000 years by Google, 2½ days by IBM. Go forward: a run of 15 hours appears in 2021, and in 2024 one of 86.4 seconds for three million samples, drawn as 29 seconds per million. Then go through the other cases and compare what the claimants say with what others say. Three cases have no pair of times, because accuracy is in question or no times are given.`,
      scope: String.raw`**No experiment settles it.** The thesis speaks of growing sizes, an experiment has one size. To break it one needs (a) quantum machines that work at any size and (b) a proof that no fast classical method exists. Both are missing; (b) would also separate complexity classes that nobody can separate today. Of the deterministic version the encyclopedia remarks that it would be trivial if P = NP. For quantum machines nobody knows whether P = NP would be enough.

**The counts** are steps of our own machines from 7.5 and 7.10, for single programs. An upper bound is no running time, and eight sizes show no limit.

**The circuit** stands on a line, with gates of one kind (CZ) and random turns with a fixed seed. For circuits in two dimensions other networks are used, and a chain does worse. The lines on the right use the rule $\min(\text{gates across},k,n-k)$ for the power of 2 at a cut with $k$ qubits on one side; we tested it against computed ranks for up to 12 qubits and 14 layers. For CZ gates on a line the rule is an upper bound for every circuit; that it is *reached* we found for this one. A general gate on two qubits can multiply the rank by 4, not 2. The memory is that of these two exact methods, with 16 bytes per number; it is no lower bound for others.

**The claims, as we found them in December 2026.** Every claim and answer stands at its first public appearance, also as a preprint. Most numbers come from companies that build the machines or from their competitors. The times do not all measure the same work: case 1 is scaled to one million samples, but IBM’s 2½ days were for *all* amplitudes, and some runs reach another accuracy. “We found no answer” is no more than that: we did not search in depth. The review we follow is written by people who simulate quantum circuits classically, and it reports some of their own runs. Google calls its assumptions for the $10^{25}$ years conservative, with free use of the disks of Frontier, and expects classical computers to improve. King and colleagues also treated lattices of infinite dimension, which the answer of Tindall and colleagues does not cover.`,
      viz: extendedViz,
    },
    {
      num: '8.13', kind: 'Definition', name: 'Computable real numbers (Turing, 1936)',
      deps: ['toc-7.9', 'toc-1.5'], see: ['toc-7.13', 'pma-2.43a', 'toc-7.7'], tags: ['computable analysis', 'interval arithmetic', 'diagonal argument', 'measure zero'],
      credit: 'Turing, 1936, with a correction dated 1937; overlapping intervals after Brouwer, as Turing says; Specker, 1949 (a computable sequence whose limit is not computable)',
      refs: ['Sipser §3.3 (syllabus guide; not read for this page)', 'Avigad & Brattka, Computability and analysis: the historical development, §§2.3–2.5', 'Petzold 2008, Turing and Brouwer: The Unexplored Connection', 'Turing 1936 and the correction, Proc. London Math. Soc. (2) 43, 544–546 (not read; quoted from the two texts above)', 'Specker 1949, Rice, Kreisel & Lacombe (not read; known from Avigad & Brattka)'],
      links: { 'history of computable analysis': ARXIV + 'pdf/1206.3431', 'Turing and Brouwer': 'https://charlespetzold.com/blog/2008/05/Turing-and-Brouwer.html', 'Turing’s papers, to view': 'https://turingarchive.kings.cam.ac.uk/publications-lectures-and-talks-amtb/amt-b-12' },
      statement: String.raw`A real number $x$ is **computable** if one machine, started once, writes its digits one after another and never has to take one back. Equivalently: there is a program that for each $i$ gives a fraction $q_i$ with
$$|x-q_i|<2^{-i}.$$
The two definitions give the same numbers. All fractions, $\sqrt2$, $e$, $\pi$ and Euler’s $\gamma$ are computable.

But there is **no single program** that turns every list $q_1,q_2,\dots$ into digits.

The computable numbers are **countable**, since programs are. A countable set has **measure zero**: for every $\varepsilon>0$ it can be covered by intervals of total length at most $\varepsilon$. So a number drawn evenly from $[0,1]$ is computable with probability 0.

A computable sequence that converges is **not enough**. One must also be able to compute how near its terms are.`,
      idea: String.raw`**Certified digits.** Keep an interval that surely holds $x$. If it lies inside one cell of width $2^{-k}$, then $k$ digits are settled. For $e$ and $\pi$ we use
$$\begin{aligned}&0<e-\sum_{k=0}^{N}\frac1{k!}<\frac1{N!\,N},\\[2pt]&\pi=16\arctan\tfrac15-4\arctan\tfrac1{239}.\end{aligned}$$
An arctangent lies between two neighbouring partial sums of its alternating series.

**Why a digit may wait.** The interval can lie across a border between cells, however short it is. If $x$ is irrational it is on no border, and some later interval clears it. If $x$ *is* a border, such as ½, it may never clear. For that one number a short program prints 1000…; but nobody can tell from the approximations when to use it. That is why the definitions agree number by number and yet no program translates.

**Turing’s repair** is to let cells overlap. Turing writes the fractional part as
$$\sum_{r\ge1}(2c_r-1)\Bigl(\frac23\Bigr)^r,\quad c_r\in\{0,1\}.$$
Now a short interval always fits into one of two neighbours, whatever was printed before: what the printed digits still allow is a stretch, its two parts overlap in a third of it, and an interval no longer than that lies in one part. So no digit is taken back. The price: one number has many codes.

**Measure zero.** Put an interval of length $\varepsilon/2^n$ round the $n$-th number. All lengths together are $\varepsilon$.

**The diagonal** makes, from any list, a number that is not on it. If a program could list all computable numbers, digits included, the new number would be computable and yet missing. So no program can.

**No rate, no number.** List the programs that stop, in the order found, and add $2^{-p}$ for number $p$. The sums are computable, they grow, and their limit is not computable: it would tell which programs stop.`,
      caption: String.raw`**Certified digits:** add steps. New digits are gold. For *e* step 7 brings none: the interval lies across a border. For √2 every step settles exactly one digit, because the square of the border itself is compared with 2. For γ the 21st digit waits through two doublings. With ½ nothing is ever certain. **A digit that waits:** the program reads ½, ½, ½, … and must print. Raise $k$: the number that defeats it moves closer, but it is always there. Try *prints 0*, then *waits*. Now write in Turing’s digits: from the same readings digits come, and as $k$ grows the printed ones stay and new ones are added. **Almost every number:** compare the gold digits with the last row. Put the new number in front of the list: the next one is new again. Then make ε small and watch the blue vanish.`,
      scope: String.raw`**γ is computable.** We use $\frac1{2n+2}<H_n-\ln n-\gamma<\frac1{2n}$ with $n=2^N$, where $H_n=1+\frac12+\dots+\frac1n$. Nobody has proved γ irrational. So nobody can promise in advance that a waiting digit will be settled; if γ were a border, another short program would print it. Petzold reports that γ is the example in Turing’s correction, and suggests that Turing met Brouwer’s idea through people in Princeton; that is Petzold’s inference.

**Two digit strings, one number.** ½ is 1000… and 0111… in binary. The diagonal number avoids this: it has no 0 and no 9.

**Random points.** The points on our screen come from a program, so every one of them *is* computable. They show how much length is covered, nothing more. The list has 200 numbers of our choice, not all computable ones. “Probability 0” does not mean impossible.

**A cover can even be listed by a program:** Kreisel and Lacombe showed that intervals which a program lists, of total length as small as you like, contain *all* computable reals, although no program can list these numbers without gaps and errors.

**Equality cannot be decided.** No program tells from two computable numbers, given by their approximations, whether they are equal (Rice). If they are known to differ, one can find out which is larger.

**Dates.** The correction stands in volume 43. It is dated 1937 or 1938, by volume or by part. Digits here are after the point. Decimals in the third view, binary digits in the first.`,
      viz: realViz,
    },
    {
      num: '8.14', kind: 'Paper', name: 'An Unsolvable Problem of Elementary Number Theory',
      paper: { authors: 'Alonzo Church', year: 1936, title: 'An Unsolvable Problem of Elementary Number Theory', venue: 'American Journal of Mathematics 58 (2): 345–363', doi: '10.2307/2371045' },
      introduces: ['toc-8.6', 'toc-8.11', 'pl-3.7'], deps: ['pl-2.4', 'toc-8.4', 'logic-7.7'], see: ['pl-2.7', 'pl-3.6', 'toc-7.13', 'logic-7.9'], tags: ['lambda calculus', 'undecidability', 'diagonal argument', 'history'],
      credit: 'Alonzo Church, 1936',
      refs: ['Deutsch & Marshall, Alonzo Church, Stanford Encyclopedia of Philosophy, supplements A and D', 'Church 1936 (not read: no open copy found; known from the entry and supplement A, which quote it)', 'Sieg 1997 and Gandy 1992 (not read; quoted in supplement A)'],
      links: { 'the thesis, with Church’s words': SEP + 'church/', 'the paper’s argument': SEP + 'church/supplementA.html', 'its λ-calculus': SEP + 'church/supplementD.html', 'the paper (closed)': 'https://doi.org/10.2307/2371045' },
      statement: String.raw`A λ-term is built from variables by application $M\,N$ and abstraction $\lambda x.\,M$. A part $(\lambda x.\,M)\,N$ may be replaced by $M$ with $N$ put for $x$. A term with no such part is **in normal form**. A term **has** a normal form if replacements, forward or backward, lead to one.

To be *in* normal form can be read off. For the other question Church shows:

- **Theorem XVIII.** No recursive function tells of every term whether it has a normal form.
- **Theorem XIX.** None tells of every two terms whether one can be converted to the other.

The paper also *defines* an effectively calculable function of positive integers, “by identifying it with the notion of a recursive function of positive integers (or of a λ-definable function of positive integers)”. Today: **Church’s thesis** (8.11).`,
      idea: String.raw`Numbers are terms: 1 is $\lambda f x.\,f\,x$, 2 is $\lambda f x.\,f\,(f\,x)$, and so on. Church starts at 1. The later 0, $\lambda f x.\,x$, drops $f$, and the rules of 1936 allow no λ that drops its variable.

**The diagonal.** Let $A_1,A_2,\dots$ be the list of all terms that have a normal form. Suppose some procedure decides who has one. Then one can calculate
$$E(n)=\begin{cases}m+1&\text{if }A_n(n)\text{ becomes}\\&\text{the number }m,\\1&\text{if it becomes}\\&\text{no number.}\end{cases}$$
(1) $E$ is calculable, so some term defines it. *Here the outline of the proof uses Church’s thesis*; if the procedure is itself given as a recursive function or a λ-term, the step is a theorem.
(2) That term has a normal form, because $E(1)$ has one.
(3) So it is $A_N$ for some $N$. But then $E(N)$ must differ from $A_N(N)=E(N)$. No such procedure exists.

**Step (2) needs Church’s own calculus,** where every λ must use its variable. Today’s calculus allows a term to throw parts away. There
$$\lambda n.\,n\,(\lambda z.\,1)\,(\omega\,\omega)$$
gives 1 for every number $n\ge1$ and yet has no normal form.

**One half can be done.** The terms that have a normal form can be listed, one after another (Theorem XV). So a “yes” is found in the end. It is “no” that no method can always give.

**What each procedure misses.** A clock misses what comes just after it stops. Waiting for repetition misses terms that grow for ever. The diagonal finds the fault without looking inside: it asks the procedure about a term that does the opposite of the answer.`,
      caption: String.raw`**Reduce a term:** step through 2 + 3 until the numeral 5 stands there. Then take ω ω, where ω is $\lambda x.\,x\,x$: it comes back to itself. δ δ, with $\delta=\lambda x.\,x\,x\,x$, only grows. K I (ω ω) stops if the leftmost redex goes first; from inside it never does. **Plug in a procedure:** the clock with $s=20$ is wrong on four of thirteen terms. Raise $s$ to 300: two faults stay, and one of them was built against you. Choose *no, only if a term comes back*. Then write your own rule. In it $d$ is 1 if the run has stopped, $r$ is 1 if a term has come back, $z$ is the size now, $a$ the size at the start, $n$ the number of redexes. **Church’s diagonal:** the last row is made from the gold cells and the procedure’s answers. A red cell comes from a wrong answer; below it stands what $E(n)$ should be. With $s=20$ this is place 6: the run of 127 steps is cut off. With $s=300$ all eight are right. On the right the procedure is asked about $E$ itself, and no $s$ helps.`,
      scope: String.raw`**An example is not the proof.** We show one term against each procedure. The theorem covers every procedure, also those nobody has thought of. Steps are counted with the leftmost redex first; if a term has a normal form, this order finds it (pl-3.6). “Never stops” is known here because a term comes back, or because the redex just reduced appears again inside the result: at the front for δ δ, behind one more $f$ for Y $f$.

**What this page simplifies.** We write terms in today’s way and call a replaceable part a redex. We only replace forward, while Church’s conversion also goes backward. The theorems in the paper speak of functions of *formulas* with the values 2 and 1; formulas are first turned into numbers. The eight terms are our choice, not the start of Church’s list. $E$ is not written out as a λ-term. Our count for $E$ meeting itself runs a small program in which every step, also those of the procedure, costs 1. We follow the encyclopedia’s outline of the proof, not the paper, which we could not read.

**Which decision problem?** This paper is not the one on first-order logic. That is Church’s second paper of 1936, “A Note on the Entscheidungsproblem” (logic-7.9). Here Church draws one consequence for logic: if the system of *Principia Mathematica* is ω-consistent (it never proves that a number with some property exists while refuting the property for each single number), its decision problem is unsolvable.

**The thesis.** Church put it in terms of recursive functions, though the paper works with λ. The encyclopedia thinks it likely that Church was reacting to Gödel’s doubts about λ-definability. Church argued for it: if each step of a proof system is recursive, then so is every function calculated in it. Sieg objects that the crucial step, that the steps are recursive, “is not argued for at all”. The authors of the encyclopedia see nothing circular in the argument. Gandy names what may remain: some new kind of proof might have steps that are not recursive.`,
      viz: churchViz,
    },
  ],
};
