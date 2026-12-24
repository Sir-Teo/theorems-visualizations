// Theory of Computation, chapter 8: 8.1 to 8.3. Views in ch08.viz.js, models in ch08a.model.shared.js.
import { counterViz, blocksViz, ackermannViz } from './ch08.viz.js';

const SEP = 'https://plato.stanford.edu/entries/recursive-functions/', SCAN = 'https://gdz.sub.uni-goettingen.de/iiif/image/gdz:PPN235181684_';

export default {
  collection: 'toc', chapter: 8,
  title: 'Models of computation and the Church–Turing thesis',
  summary: String.raw`Counters, recursive definitions with an unlimited search, λ-terms, cellular automata, words that are cut and extended, and lists of fractions look nothing alike. Yet each can do what a Turing machine does, once input and output are coded in the right way. The search is needed: loops of a length fixed in advance always end, but they miss Ackermann’s function. That agreement is the main evidence for the Church–Turing thesis, which is a hypothesis and not a theorem. Its extended version, about speed, is questioned by quantum computers. The chapter ends with the real numbers that a machine can print digit by digit, and with the paper of 1936 in which Church proved a problem unsolvable.`,
  items: [
    {
      num: '8.1', kind: 'Model', name: 'Counter machines and two-counter universality',
      deps: ['toc-7.8'], see: ['nt-1.6', 'toc-7.10'], tags: ['counter machine', 'encoding', 'simulation'], credit: 'Minsky, early 1960s (two counters suffice); Schroeppel, 26 September 1970, and independently Frances Yao (the barrier); Minsky and Liknaitzky (the coded case)',
      refs: ['Sipser §3.2 (syllabus guide; not read for this page)', 'HAKMEM, MIT AI Memo 239, 1972, item 64', 'Schroeppel, A Two Counter Machine Cannot Calculate 2^N, MIT AI Memo 257, 1972 (only the catalogue page read)', 'Petersen 2015, Efficient Computation by Three Counter Machines', 'Jaros, Kaminski, Kadziolka and Lasota 2026, Symmetric two-counter machines (preprint; pp. 1–3 read)', 'Minsky 1961 and 1967 (not read; known from the preprint above and HAKMEM)'],
      links: { 'HAKMEM, item 64': 'https://jjj.de/hakmem/automata.html', 'Schroeppel’s memo': 'https://dspace.mit.edu/handle/1721.1/6202', 'three counters': 'https://arxiv.org/pdf/1501.02212', 'symmetric machines': 'https://arxiv.org/pdf/2610.23495' },
      statement: String.raw`A **counter machine** has a fixed program and a few counters. Each holds a whole number $0,1,2,\ldots$ without an upper limit. An instruction adds 1 to a counter, or takes 1 away and jumps elsewhere if the counter is 0. A program may also stop.

*Theorem.* For every Turing machine there is a machine with **two counters** that does the same work, if input and output are written in a code. Three registers $a,b,c$ stand in counter 1 as one number,
$$n=2^a\,3^b\,5^c,$$
and counter 2 is **work space**, which is 0 between two instructions.

*Theorem (Schroeppel).* The code is needed. No machine with two counters that starts with a plain $N$ in one of them can produce $2^N$ for every $N$. Started with $2^N$, a machine can produce $2^{2^N}$.`,
      idea: String.raw`**From tape to three registers.** By 7.8 two stacks replace the tape. With two stack symbols, read a stack as a number in base 3, its top symbol as the last digit. To push the digit $d$, replace $a$ by $3a+d$. To pop, divide by 3; the remainder is the symbol. Both need a third register $c$ to count into.

**From three registers to two counters.** Adding 1 to $b$ multiplies $n$ by 3. Taking 1 from $b$ divides $n$ by 3, and $b=0$ means that 3 does not divide $n$. That is right because every number has only one factorisation into primes. The multiplication: take 1 from counter 1, put 3 in counter 2, until counter 1 is empty; then carry everything back. Division goes the other way round. If counter 1 runs dry in the middle of a group, the test has failed, and the number must be put back.

**The price.** One step is one added 1, or one attempt to take 1 away. For the prime $p$:
$$\begin{aligned}\text{multiply }n:&\ (3p+1)\,n+2\\ \text{divide }n=pq:&\ (p+3)\,q+2\\ \text{failed test:}&\ 2(p+1)\,q+2r+2\end{aligned}$$
In the last line $n=pq+r$ with $0<r<p$.`,
      caption: String.raw`**A program on two counters:** play, or go one line at a time. The blue number is the code, the orange one is work space. For a = b = 2 the program *a := a + b* makes 5 steps on registers and 312 on two counters. The red stretch at the end, *putting the number back*, is a failed test: 3 does not divide the code, so b = 0, but the code must be rebuilt. Change a and b, then the program. **From a Turing machine:** the small machine adds a 1 to a row of 1s and walks back. Read one situation as tape, stacks, registers and one number. With no 1s at all it makes 2 steps on the tape and a few thousand on two counters; with four 1s, 10 steps become a number of 256 digits. **What the coding hides:** now counter 1 gets a plain N. The packed program takes N for a code and answers rightly only when N is a power of 2. Doubling is right for 1 and 2 only. With a third counter all twelve points are green.`,
      scope: String.raw`**“Two counters compute everything” is wrong without the words about the code.** The three programs in the last view are examples. They do not prove Schroeppel’s theorem, and we give no proof: we could read only the statement in HAKMEM and the catalogue page of the memo.

**Three counters are stronger on plain input.** Our third program shows it for $2^N$. Petersen shows that three counters multiply two plain numbers in polynomial time.

**Two primes or three?** The first view needs only $2^a3^b$, because its programs use two registers. The full chain needs a third register, so a third prime. One counter alone would not do for our method: it leaves no place to count into.

**Slow on purpose.** The model shows what is possible, not how to do it well. The step counts belong to our programs and our unit. Those in the chain are added up from the three formulas, which we tested against real runs.

**The condition matters.** A preprint of 2026 treats nondeterministic two-counter machines whose set of moves stays the same when the counters are swapped. For these, it says, one can decide which situations are reachable, so they are not universal.`,
      viz: counterViz,
    },
    {
      num: '8.2', kind: 'Definition', name: 'Primitive recursive functions',
      deps: [], see: ['algo-6.13', 'logic-7.4'], tags: ['recursion', 'total functions', 'bounded search'], credit: 'Dedekind, 1888 (such definitions are sound; +, · and powers); Skolem, 1923; Gödel, 1931 (the class, called “recursive”); Péter (the name)',
      refs: ['Sipser §3.2 (syllabus guide; not read for this page)', 'Recursive Functions, Stanford Encyclopedia of Philosophy, §§1.1–1.6 and 2.2 (in part)', 'Péter 1935, Math. Ann. 111, 42–60 (pp. 42 and 55 read for this lesson)', 'Kleene 1936, Math. Ann. 112, 736 (one page read)', 'Dedekind 1888, Skolem 1923 and Gödel 1931 (not read; known from the Stanford Encyclopedia)'],
      links: { 'history and definitions': SEP, 'Péter 1935, p. 42': SCAN + '0111:00000046/full/1000,/0/default.jpg', 'Péter 1935, p. 55': SCAN + '0111:00000059/full/1000,/0/default.jpg', 'Kleene 1936, p. 736': SCAN + '0112:00000740/full/1000,/0/default.jpg' },
      statement: String.raw`All numbers here are $0,1,2,\ldots$ Start with three kinds of **blocks**: zero $Z(x)=0$, successor $S(x)=x+1$, and projections $P_i(x_1,\ldots,x_k)=x_i$. There are two ways to join blocks.

**Composition:** put the results of $g_1,\ldots,g_k$ into $h$.

**Primitive recursion:** from $g$ and $h$ make the function $f$ with
$$\begin{aligned}f(x,0)&=g(x),\\ f(x,y+1)&=h\bigl(x,\,y,\,f(x,y)\bigr).\end{aligned}$$
Here $x$ may stand for several numbers, or for none; then $g$ is a constant.

A function is **primitive recursive** if it can be built from the blocks in finitely many such steps. Every primitive recursive function has a value for every input.`,
      idea: String.raw`Addition repeats the successor, multiplication repeats addition, powers repeat multiplication:
$$\begin{aligned}x+(y{+}1)&=S(x+y)\\ x\cdot(y{+}1)&=x+x\cdot y\\ x^{y+1}&=x\cdot x^y\end{aligned}$$

**Why there is always a value.** The blocks have values everywhere. Composition keeps this. In a recursion $f(x,y)$ needs $f(x,y-1)$, and so on; after exactly $y$ rounds one is at $f(x,0)=g(x)$. So one goes through the building steps one by one. The point is that **the number of rounds is known before the first one starts**. Such a definition is a loop “do this $y$ times”, never a loop “go on until”.

**Search with a bound** is therefore allowed. To find the least $z\le b$ that passes a test $R$, make $b+1$ rounds and carry the answer so far, $m$:
$$\begin{aligned}m(0)&=0,\\ m(y{+}1)&=\begin{cases}m(y)&\text{if }m(y)<y,\\ y&\text{else, if }R(y),\\ y{+}1&\text{else}.\end{cases}\end{aligned}$$
At the end $m\le b$ is the answer, and $m=b+1$ says that there is none. Comparisons and cases like these can be built from the blocks too.`,
      caption: String.raw`**Snap blocks together:** choose the start and the round. Zero and *x + z* give multiplication: the purple block *add* was built before, one row down. Now take 1 and *x · z* for powers, then 1 and *$x^z$* for towers of powers. Try *x* and *z − 1*: subtraction that stops at 0. The table shows the values; the gold cell comes from the cell to its left. On a narrow screen an entry such as 10¹⁵⁴ gives only the size. **Watch it unfold:** go down line by line to y = 0, then back up. The chart starts only then: its blue points count uses of blocks, the green ones show the value. With 0 and *x + z* the steps outgrow the value; with *x* and *z − 1* the value falls and the steps still rise. **Search with a bound:** move x and b. The search always makes b + 1 rounds, also after a hit: that is the purple stretch. With a bound that is too small it answers b + 1, the red cell, meaning “none up to b”. Choose *z² = x* with x = 30: no bound helps.`,
      scope: String.raw`**What we count.** One step is one use of a block: $Z$, $S$ or $P_i$ once, a composition once, a recursion once for every line it uses. The numbers belong to the way we built each function. Another construction of the same function can cost more or less.

**Primitive recursive does not mean fast.** The tower with $x=2$ is $1,2,4,16,65{,}536$, and the next value has 19,729 digits. It is primitive recursive.

**Computable does not mean primitive recursive.** Lesson 8.3 gives a function that always has a value and can be computed, but lies outside the class. Kleene remarked in 1936 that such a function has, in a certain sense, a computation longer than any primitive recursive function allows. It is a standard result, not proved here, that the class is the same as what programs with only counted loops can compute.

**Names.** Gödel wrote simply “recursive”. The word “primitive” for this class is due to Rózsa Péter, whose paper of 1935 speaks of *primitive Rekursionen* (p. 55). Péter also warned there (p. 42) that the class depends on which kind of recursion one allows.

In the table $0^0=1$, as the recursion for powers demands.`,
      viz: blocksViz,
    },
    {
      num: '8.3', kind: 'Theorem', name: 'Ackermann’s function is not primitive recursive',
      deps: ['toc-8.2'], see: ['algo-6.13'], tags: ['Ackermann function', 'growth', 'domination'], credit: 'Ackermann, 1928 (three arguments; first printed in Hilbert, 1926); Péter, 1935 (two arguments); the form with n + 1 is usually credited to R. M. Robinson, 1948; Sudan, 1927, is often named for an earlier example',
      refs: ['Sipser §3.2 (syllabus guide; not read for this page)', 'Ackermann 1928, Math. Ann. 99, 118–133 (p. 120 read)', 'Péter 1935, Math. Ann. 111, 42–60 (pp. 42, 55–59 read)', 'Recursive Functions, Stanford Encyclopedia of Philosophy, supplement on the Ackermann and Péter functions', 'Ackermann function, Wikipedia (for Robinson and Sudan)', 'Hilbert 1926, Sudan 1927 and Robinson 1948 (not read)'],
      links: { 'Ackermann 1928, p. 120': SCAN + '0099:00000124/full/900,/0/default.jpg', 'Péter 1935, p. 59': SCAN + '0111:00000063/full/700,/0/default.jpg', 'history of the functions': SEP + 'ackermann-peter.html', 'the usual form': 'https://en.wikipedia.org/wiki/Ackermann_function' },
      statement: String.raw`We use the form found in most textbooks today:
$$\begin{aligned}A(0,n)&=n+1,\\ A(m{+}1,0)&=A(m,1),\\ A(m{+}1,n{+}1)&=A(m,k),\\ \text{with }k&=A(m{+}1,n).\end{aligned}$$
It has a value for all $m,n$. Each single row $n\mapsto A(m,n)$, with $m$ fixed, is primitive recursive.

*Domination lemma.* For every primitive recursive $f$ there is a number $m$ such that
$$f(x_1,\ldots,x_k)<A\bigl(m,\,\max x_i\bigr)$$
for **all** inputs.

*Theorem.* So $A$ itself is not primitive recursive. If it were, $f(x)=A(x,x)$ would be too. The lemma would give an $m$ with $A(x,x)<A(m,x)$ for all $x$, and $x=m$ would give $A(m,m)<A(m,m)$.`,
      idea: String.raw`Three facts, each by induction: $A(m,n)>n$; rows increase in $n$; and $A(m{+}1,n)\ge A(m,n{+}1)$, so columns increase too. They give one useful line. For every $p$
$$\begin{aligned}A\bigl(p,A(p{+}1,n)\bigr)&=A(p{+}1,n{+}1)\\ &\le A(p{+}2,n).\end{aligned}$$
Now follow the building steps of 8.2 and give each function an index $m$.

**Blocks.** $Z$ and $P_i$ get 0, $S$ gets 1.

**Composition.** If $h$ has index $i$ and all inner functions have at most $j$, the result gets $\max(i+2,\,j+1)$, by the line above.

**Recursion.** Let $g$ have index $i$, $h$ index $j$, and $r=\max(i,j+1)$. By induction on $y$,
$$f(x,y)<A\bigl(r,\ \max x+y\bigr),$$
because each round costs one application of row $j$, and row $j+1$ pays for it. The sum in the argument costs 2 more, since $\max x+y<A(2,\max(x,y))$. Without $x$ it costs nothing.

**The numbers in the last view.** $x+y$ has index 2 and $2^x$ has 3, so composition gives at least 4 and 5. *Repeat* is a recursion without $x$. Its start value 2 has index 2, since $2<A(2,0)=3$. Its round $h(y,z)=f(z)$ keeps the index $m\ge1$ of $f$, since $f(z)<A(m,z)\le A(m,\max(y,z))$. So the result gets $\max(2,m+1)=m+1$.

So a finite number of building steps gives a finite index. $A$ has no index, for it uses all rows.`,
      caption: String.raw`**Table and calls:** choose a cell and step through the recursion. The orange cell must be known first. Its value names the column in the row above. A(3, 4) = 125 already takes 10,307 calls. Then set m = 4 and move n to 1: 65,533 needs 2,862,984,010 calls. 2↑↑5 means a tower of five twos. **Which function?** Four versions share the name. Choose a version and a row. The same row can grow in different ways: row 2 is linear in the n + 1 form, exponential for Ackermann and a tower for Péter. What they share is that every row repeats the one before, so each kind of growth comes, only in another row. In row 0 two of the lines coincide. The vertical scale here and in the last view is made for towers: each mark is 2 to the power of the mark below it. An entry such as 10¹⁵⁴… gives only the size. **Try to outgrow it:** start with 2x and press *repeat f*. Now f(x) = $2^{x+1}$, and row 2 fails while row 3 holds. Add more steps, up to four. Each raises the index m; the list beside the chart shows by which rule. Row m always holds. Often a lower row passes the test as well: the index is enough, not the smallest. Where the numbers are too large to compare, the page gives no verdict. At last choose A(x, x): whatever row you test, it is reached at x = m. The chart shows this up to x = 4.`,
      scope: String.raw`**Which function is this?** Ackermann’s own has three arguments: $\varphi(a,b,0)=a+b$, then $\varphi(a,b,1)=ab$ and $\varphi(a,b,2)=a^b$. Ackermann showed that $\varphi(a,a,a)$ outgrows every function defined with ordinary recursion only. Rózsa Péter’s of 1935 has the same last two lines as ours but starts with $\varphi(0,n)=2n+1$, and Péter’s lemma, like ours, gives an $m$ that works for all $n$. The Stanford Encyclopedia ascribes the start $n+1$ to Péter; the printed paper has $2n+1$. Lesson algo-6.13 uses a fourth version. We prove the lemma only for the first.

**Where the proof comes from.** The plan is Péter’s (1935, pp. 55–59): the three facts, then an index for each building step. The rules for the form with $n+1$ were worked out again for this page. We also tested them on all 1,023 functions that the last view can build, but a test is not a proof.

**The picture proves nothing.** It tests $x=0,\ldots,8$. The proof is the argument above. Very large values are kept as towers with rounded tops. Where $f(x)$ is beyond even that, it is still larger than every row value that we can write out. Against larger row values the page gives no verdict.

**Fast growth is a reason, not the only one.** One can list the primitive recursive functions of one argument by a program as $f_0,f_1,\ldots$ Let $d(n)=1$ if $f_n(n)=0$, and $d(n)=0$ otherwise. This $d$ is computable and never above 1. It is not in the list, since it differs from $f_n$ at $n$.

**The calls** are those of the three lines used blindly, without remembering any value. For $m=3$ they follow a formula that we tested against real runs; the count for $A(4,1)$ comes from it. A program that remembers row values needs far fewer.`,
      viz: ackermannViz,
    },
  ],
};
