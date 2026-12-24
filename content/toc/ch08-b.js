// Theory of Computation, chapter 8, part b: 8.4, 8.5, 8.6 and 8.11. Views in ch08b.viz.js, models in ch08b.model.shared.js, the voices of 8.11 in ch08b.data.shared.js.
import { compileViz, searchViz, termViz, thesisViz } from './ch08b.viz.js';

const REC = 'https://plato.stanford.edu/entries/recursive-functions/', THESIS = 'https://plato.stanford.edu/entries/church-turing/', KLEENE = 'https://gdz.sub.uni-goettingen.de/iiif/image/gdz:PPN235181684_0112:00000740/full/1000,/0/default.jpg';
const GUIDE = '(syllabus guide; not read for this page)';

export default {
  collection: 'toc', chapter: 8,
  items: [
    {
      num: '8.4', kind: 'Definition', name: 'μ-recursive (partial recursive) functions',
      deps: ['toc-8.2'], see: ['algo-6.13', 'toc-7.3', 'logic-7.4'], tags: ['recursive functions', 'minimization', 'partial functions'], credit: 'Kleene, 1936 (unlimited search over a primitive recursive relation, for total functions); the version for partial functions came later',
      refs: [`Sipser §3.2 ${GUIDE}`, 'Dean & Naibo, Recursive Functions, Stanford Encyclopedia of Philosophy, §2.2', 'Kleene 1936, Math. Ann. 112, p. 736', 'Kleene 1938 (not read; known from the encyclopedia)', 'Weisstein, Odd Perfect Number, MathWorld'],
      links: { 'recursive functions': REC, 'Kleene 1936, p. 736': KLEENE, 'odd perfect numbers': 'https://mathworld.wolfram.com/OddPerfectNumber.html' },
      statement: String.raw`Functions here take natural numbers and may have **no value** at some places. **Minimization** makes a function $h$ from a function $f$:
$$\begin{aligned}h(x)&=\mu y\,[f(x,y)=0]\\&=z\end{aligned}$$
if $f(x,z)=0$ **and** $f(x,w)$ has a value other than 0 for every $w<z$. If there is no such $z$, then $h(x)$ has no value.

The **partial recursive** (or μ-recursive) functions are the smallest class that contains zero, successor and the projections and is closed under composition, primitive recursion and minimization. A composition or a recursion has a value only if every value it asks for on the way exists, even one that is not used later. A partial recursive function that has a value everywhere is called **recursive**.

So three classes lie one inside the other: primitive recursive, recursive, partial recursive. Total functions belong to the third class too: “partial” means that gaps are allowed, not that there must be one.`,
      idea: String.raw`To compute $\mu$, ask for $f(x,0)$, then $f(x,1)$, and so on, and stop at the first 0. This can fail in two ways. All values exist and none is 0; or some value on the way does not exist, and the search waits for it.

**Why must earlier values exist?** Suppose we said instead: take the least $y$ with $f(x,y)=0$ and ignore gaps. Let $f(x,1)=0$ always, and let $f(x,0)=0$ if machine number $x$ stops on input $x$, with no value otherwise. This $f$ can be computed: simulate and wait. The new rule would give 0 if the machine stops and 1 if not. It would decide the halting problem, which no machine can do. The definition with “has a value” asks only for what a search can deliver.

**Searching in turns** does not help. It finds *some* zero if there is one, but which one depends on how fast the values arrive, not only on what they are.`,
      caption: String.raw`**A search:** each tile is one value of $f$, and each bar below is one test; the search ends when a bar meets the line. Play it for $x=7$: no square is 7, so the bars come near 0 and then grow. Try $x=9$. The plot on the other side shows what is known for every $x$ after as many tests. *A third* always ends. In *f with gaps* choose $x=6$: $f(6,5)=0$, but $f(6,3)$ asks for a $z$ with $4z=6$, and there the search hangs. For the odd perfect number nobody knows. **Why gaps block it:** let $f(0)$ take longer and longer. From 7 units of work on, the search in turns reports 4 before the 0 at $y=0$ arrives. Move to *never known*: μ has no value now. **Three classes:** pick a function and read why it lives where it does. Being written with μ does not put a function outside the primitive recursive ones.`,
      scope: String.raw`**Not found is not “does not exist”.** A spinning counter proves nothing. Red dots appear only when an argument is at hand: the squares have passed $x$, or $(y+1)z$ has. For odd perfect numbers there is no such argument; MathWorld says it is not known whether any exist.

**What a test is.** One test is one value of $f$. In *f with gaps* the value is itself found by a search, and there one test is one $z$. That $f$ is
$$f(x,y)=\tfrac{x}{y+1}\mathbin{\dot-}1$$
if $y+1$ divides $x$, with no value otherwise. $a\mathbin{\dot-}b$ is $a-b$, but 0 if $b>a$. $\sigma(N)$ is the sum of the divisors of $N$; $N$ is perfect if $\sigma(N)=2N$.

**The delays** in the second view are made up. They stand for any computation whose length one does not know.

**History.** Kleene in 1936 applied the search only where a solution exists for every $x$, so all functions there were total. The name “partial recursive” reads oddly: “recursive partial function” would be more natural, as the encyclopedia remarks.

**A(x, x)** is taken from the form of Ackermann’s function with $A(0,n)=n+1$; other forms have other values (8.3, algo-6.13).`,
      viz: searchViz,
    },
    {
      num: '8.5', kind: 'Theorem', name: 'μ-recursive equals Turing computable',
      deps: ['toc-8.4', 'toc-7.9'], see: ['toc-7.2', 'toc-7.4', 'logic-7.3'], tags: ['compilers', 'normal form', 'invariants'], credit: 'Kleene, 1936 (one unlimited search is enough); Turing, 1936 and 1937 (machines and λ-definability)',
      refs: [`Sipser §3.2 ${GUIDE}`, 'Dean & Naibo, Recursive Functions, Stanford Encyclopedia of Philosophy, §2.2.2', 'Kleene 1936, Math. Ann. 112, p. 736, Theorem IV', 'Kleene 1943 and Turing 1936, 1937 (not read; known from the encyclopedia)'],
      links: { 'the normal form theorem': REC, 'Kleene 1936, p. 736': KLEENE, 'who proved which equality': THESIS },
      statement: String.raw`A partial function on natural numbers is partial recursive **if and only if** a Turing machine computes it. Numbers stand on the tape in unary; where the function has no value, the machine never stops.

*Normal form (Kleene).* For each number $k$ of inputs there is a primitive recursive test $T_k$, and there is one primitive recursive function $u$ for all $k$, such that every partial recursive $f$ of $k$ inputs has a number $e$ with
$$f(x)\simeq u\bigl(\mu s\,T_k(e,x,s)\bigr).$$
Here $\simeq$ means: both sides have the same value, or neither has one. The number $s$ codes a complete history of a run. So **one unlimited search** is enough, however many μ’s the definition had.`,
      idea: String.raw`**From definition to machine.** The tape is a stack of numbers: each number is written as # and then that many ones, and the top of the stack is the right end. We promise for every part of the definition: *it finds its inputs on top of the stack, adds one block with its value, and changes nothing else.* Zero, successor and projections keep the promise: write, or copy a block. If the parts keep it, so does the whole. Composition: compute the inner values, call the outer part, clear away what lies between. Recursion: keep a counter and call the step that many times. Minimization: try $y=0,1,2,\ldots$ and stop at value 0. This is an induction on the build-up of the definition, and it covers all inputs at once.

**From machine to definition.** Read the tape as two numbers: $L$ for what lies left of the head, $R$ for the rest, with symbols as digits and the blank as 0. One step is then division with remainder, multiplication and addition, chosen by finitely many cases. So the situation after $t$ steps is primitive recursive in the input and $t$. One μ finds the least $t$ at which the machine has stopped, and the output is read off. Hence every partial recursive function can be written with a single μ.

**T is a checker.** It does not run anything. It is given a finite history and compares neighbouring rows, with loops whose length is known beforehand.`,
      caption: String.raw`**Definition → machine:** step through the moments at which a part starts or ends. A column of squares is one number, the rightmost is the top of the stack, and the line below shows the same as signs on the tape. Grey columns must stay as they are. Now spoil the compiler: *forgets to clear away* breaks a promise for $x+y$. *Counts too early* passes every test with $x+y$ and $x\cdot y$; choose $x\mathbin{\dot-}1$ with $x=3$ and it gives 3. Tests on two functions would have missed it; the promise does not. **Machine → arithmetic:** follow $L$ and $R$, then go to the end. With *half* and an odd $n$ the search for $t$ has no end. The last machine is the one compiled from $x\mathbin{\dot-}1$, translated back. **T checks a history:** write another symbol into one cell, or leave out the last row, and T is false.`,
      scope: String.raw`**What is proved where.** The promise and the arithmetic of one step are the proof, in outline. The runs are examples. Each run here was also compared with the defining equations, block by block.

**Our choices.** One tape, five symbols, and a head that may stay in place. The recursion runs on the last input:
$$\begin{aligned}f(x,0)&=g(x),\\ f(x,y+1)&=h(x,y,f(x,y)).\end{aligned}$$
Z, S, P, C, R and μ stand for zero, successor, projection, composition, recursion and minimization. In the picture C has the outer function as its first branch. A pictured run is cut off after 60,000 steps or 900 moments.

**Cost.** The compiled machine for $x+y$ has 167 states and takes 1,825 steps for $2+2$. The theorem says nothing about speed.

**The number s** shown has a base chosen for this one machine. Kleene’s $T_k$ uses one coding for all $e$.

**History.** Kleene’s paper of 1936 speaks of systems of equations and of total functions, not of machines. Kleene’s Theorem IV says that only an unlimited search has to be added to the primitive recursive functions. The link with machines runs through Turing’s proof that they match λ-definability.`,
      viz: compileViz,
    },
    {
      num: '8.6', kind: 'Model', name: 'λ-definable functions',
      deps: ['pl-2.4', 'pl-2.7'], see: ['pl-2.9', 'pl-2.10', 'pl-3.5', 'pl-3.6'], tags: ['lambda calculus', 'Church numerals', 'reduction order'], credit: 'Church and Kleene, with contributions by Rosser, 1932–1936',
      refs: [`Sipser §3.3 ${GUIDE}`, 'Alama & Korbmacher, The Lambda Calculus, Stanford Encyclopedia of Philosophy (definability theorem)', 'Alonzo Church, Stanford Encyclopedia of Philosophy, with supplement D', 'Church 1941, Kleene 1935, 1936 and 1981 (not read; known from the encyclopedia)'],
      links: { 'definability theorem': 'https://plato.stanford.edu/entries/lambda-calculus/', 'Church’s numerals': 'https://plato.stanford.edu/entries/church/supplementD.html', 'Kleene on the predecessor': 'https://plato.stanford.edu/entries/church/' },
      statement: String.raw`Write the number $n$ as the term that applies a function $n$ times, the **Church numeral**
$$\overline n=\lambda f.\lambda x.\,f(f(\cdots(f\,x))).$$
A closed term $F$ **defines** a function $f$ on natural numbers if for **every** $n$ at which $f$ has a value
$$F\,\overline n\ \text{ reduces to }\ \overline{f(n)}.$$
If $f$ may have gaps, one must also say what stands for “no value”. Here: $F\,\overline n$ has no normal form.

*Theorem.* Every recursive function is defined by some term. Conversely, a machine can carry out reductions, so every total function defined by a term is recursive.

A numeral has no reducible place left, and a term has at most one normal form. So the answer does not depend on the order of the steps. Whether one *arrives* does.`,
      idea: String.raw`Follow the build-up of the function. Zero, successor and projections are short terms. **Composition** applies one term to the results of others.

**Recursion** has no counter to look at. The trick is to carry one: start with the pair $(0,g)$ and apply the step
$$(i,a)\ \mapsto\ (i+1,\;h(i,a)).$$
A numeral is itself a loop, so $\overline n$ applied to the step does it $n$ times. The second half of the last pair is the value. Even the predecessor needs such a detour; Kleene reported that it was hard to find.

**Search** has no length known beforehand. It uses a fixed-point term $Y$ (pl-2.9): test $y$; if the value is not 0, call yourself with $y+1$.

**Order.** Taking the leftmost outermost place first (*normal order*) reaches the normal form whenever there is one (pl-3.6). Taking the innermost place first may work for ever on a part that would have been dropped. With our $Y$ it always does: $Y$ contains a reducible place that reproduces itself, and the innermost rule never leaves it.`,
      caption: String.raw`**Does F define f?** The first term doubles. Press *another term*: the second doubles too, the third is a square and fails at $n=1$. The fourth fits up to $n=5$; now test up to 6. One miss refutes; no number of hits proves. Type a term of your own. **Recursion as a ladder:** each pair is read off a real reduction. Compare the cost of $n!$ with that of the predecessor. **Which redex first?** A *redex* is a λ-term with an argument behind it. Step through the search for $n=2$: the gold term takes the teal argument, its variable is replaced, and the purple outcome stands below. Then take the innermost redex first: $Y$ writes one more $f$ at every step, and $n$ is never looked at. Try $n=3$: no order ends. In the last term, innermost-first turns Ω into itself for ever and never drops it.`,
      scope: String.raw`**Agreement and proof.** The table shows examples. That $\lambda n.\,\mathsf{Plus}\,n\,n$ doubles every $n$ follows from the numerals: $n$ applications, then $n$ more.

**Gaps need care.** Let one function ignore its input and always give 3. Composed with a function that has no value, the result has no value by the rules of 8.4. The plain term gives 3: that is the fourth term of the last view. For partial functions composition must first force its inputs to finish. We do not carry this out here.

**Step counts** hold for these terms and the named order. $\mathsf{Times}\,\overline n\,\overline n$ takes $2n+3$ steps in normal order, and the short predecessor $2n+5$ for $n\ge1$. A step may copy a large part of a term, so steps are no measure of work. A run is cut off at 240 steps in the last view, and in the first view when the terms get too long; then the row stays undecided.

**History.** Church’s numerals began at 1, and in the calculus of 1936 a λ had to use its variable. Zero as $\lambda f.\lambda x.\,x$, and the term $\lambda u.x$ inside our predecessor, belong to the later full calculus. In the last view numerals and known terms are written by name until a step opens them. “False” is the same term as 0 and is written 0; a letter gets a mark, as in $x'$, when it is already in use.`,
      viz: termViz,
    },
    {
      num: '8.11', kind: 'Hypothesis', name: 'Church–Turing thesis',
      deps: ['toc-8.5', 'toc-8.6', 'toc-8.7', 'toc-7.6', 'toc-8.1'], see: ['toc-7.13', 'pl-2.10', 'logic-7.9'], tags: ['foundations', 'effective methods', 'history'], credit: 'Church, 1936; Turing, 1936 (independently); Post, 1936 (a “working hypothesis”); the name goes back to Kleene, 1952 and 1967',
      refs: [`Sipser §3.3 ${GUIDE}`, 'Copeland, The Church–Turing Thesis, Stanford Encyclopedia of Philosophy (revision of December 2023)', 'Church 1936, Turing 1936, Post 1936, Kleene 1952, 1967 and 1981, Kalmár 1959, Kreisel 1965, Gandy 1980 and 1988, Mendelson 1990, Shoenfield 1993, Dershowitz & Gurevich 2008, Sieg 2008, Kripke 2013 (not read; quoted through the encyclopedia)'],
      links: { 'the thesis, its history and its limits': THESIS },
      statement: String.raw`An **effective method** is a finite list of exact instructions that a person could follow with pencil and paper, without insight, and that gives the result after finitely many steps.

**Thesis.** Every function whose values an effective method can give is computable by a Turing machine.

Three statements must be kept apart:

- **Theorem:** Turing machines, λ-terms, recursive functions and counter machines (with coded input) compute the same functions.
- **The easy half:** what a Turing machine computes, a person can compute by following its table.
- **The thesis:** the other direction. It ties an informal idea to an exact one, so it is a hypothesis with strong support, not a theorem in the usual sense.

It speaks about methods for people. It does not say what every physical device can or cannot do.`,
      idea: String.raw`**Why believe it?** Every effective method that was examined could be turned into a machine. Definitions of very different kinds turned out equal. And Turing analysed what a person does who computes: a finite number of symbols seen at once, a finite number of states of mind, one simple act at a time.

**Why is agreement not enough?** Equal definitions are right together or wrong together. Kreisel asked what excludes a systematic error. There is a warning in history: for a while the primitive recursive functions might have seemed to be all; then came Ackermann’s function (8.3). Turing’s analysis is a different kind of reason, since it starts from the person and not from a formalism.

**What the picture translates.** The automaton is made from the Turing machine: a cell holds a symbol, and perhaps the state, and its next content follows from itself and its two neighbours (7.2). The recursive definition can be sent through the compiler of 8.5; the machine it makes takes 3,806 steps for $2\cdot2$, the machine written by hand 56.`,
      caption: String.raw`**One product, five models:** choose $a$ and $b$ and play. Each run goes from its own start to its own end; a “step” means something different in each. Gold marks where each model works next, green the product so far. The automaton stands apart, one row for each update, time running downwards. **Which claim is which:** pick a claim and read its arrow as “everything here can be done there”. Compare the colours: green is proved. *Machines* and *all of physics* are other claims than the thesis. **Who held what:** go through the sixteen voices. Compare Gödel in 1935 with Gödel by 1951, after Turing’s paper; the proof of 2008 with the objection to it; and Kleene in 1952 with Kripke in 2013 on whether a proof is possible.`,
      scope: String.raw`**Evidence, not proof.** The five programs agree on 25 pairs of numbers. That shows nothing about other functions. Nor does an automaton that multiplies show that automata are universal: ours was built for one machine. Rule 110 (8.7) is a different matter, and needs repeating patterns on both sides.

**Can the thesis be proved?** Dershowitz and Gurevich (2008) offer a proof from four axioms. Copeland answers that their proposition does not mention effective calculability, and that any such proof rests on a new claim: that the axioms fit the informal idea. Mendelson (1990) holds that a proof is not ruled out merely because a notion is informal. Kripke (2013) offers one that treats a computation as a deduction; it needs a further thesis, that every mathematical argument can be put into first-order logic. Turing expected none and called the arguments “appeals to intuition”.

**Machines and physics.** Gandy proved a theorem about devices that obey four principles. Whether every finite physical system can be simulated to any accuracy, the Deutsch–Wolfram thesis, is called open. Németi’s group holds that a certain relativistic computer does not conflict with accepted physics; this is a proposal on paper. We claim neither that such devices exist nor that they cannot.

**Sources.** All voices are reported through one encyclopedia entry, whose author takes part in the debate. The choice of sixteen, and the three groups they stand in, are ours. The question of *fast* computation is another thesis (8.12).`,
      viz: thesisViz,
    },
  ],
};
