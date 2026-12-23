import { generatorsViz, problemsViz, subgroupViz, hashViz } from './ch07b.viz.js';

const KL = (s) => `Katz–Lindell §${s} (syllabus guide; not read for this page)`;
const DDH = 'https://crypto.stanford.edu/~dabo/pubs/papers/DDH.pdf', DH = 'https://ee.stanford.edu/~hellman/publications/24.pdf', LOGJAM = 'https://weakdh.org/imperfect-forward-secrecy-ccs15.pdf';
const RFC3526 = 'https://www.rfc-editor.org/rfc/rfc3526.txt', RFC7919 = 'https://www.rfc-editor.org/rfc/rfc7919.txt', CVHP = 'https://link.springer.com/content/pdf/10.1007/3-540-46766-1_38.pdf';

export default {
  collection: 'crypto', chapter: 7,
  items: [
    {
      num: '7.9', kind: 'Definition', name: 'Cyclic groups and generators',
      deps: ['nt-3.4', 'nt-3.2'], see: ['nt-3.1', 'nt-3.3', 'nt-4.5'], tags: ['cyclic groups', 'generators', 'order', 'safe primes'],
      refs: [KL('9.3.1'), 'Gillmor 2016, RFC 7919, section 5.1', 'Kivinen & Kojo 2003, RFC 3526, section 3'],
      links: { 'checking a group': RFC7919, 'the 2048-bit prime': RFC3526 },
      statement: String.raw`Let $G$ be a finite group with $n$ elements. The **order** of $g\in G$ is the least $d\ge1$ with $g^d=1$. The powers of $g$ form a subgroup with exactly $d$ elements, and
$$d\ \text{ divides }\ n.$$
If some $g$ has order $n$, then $G$ is **cyclic** and $g$ is a **generator**: its powers are all of $G$.

For a prime $p$ the group $\Z_p^*=\{1,\dots,p-1\}$ under multiplication modulo $p$ is cyclic (NT 3.2). It has $\varphi(p-1)$ generators, where $\varphi(k)$ counts the numbers from 1 to $k$ that share no factor with $k$.

**Test.** An element $g$ of $\Z_p^*$ is a generator exactly when
$$g^{(p-1)/q}\not\equiv1\pmod p$$
for **every** prime $q$ that divides $p-1$.`,
      idea: String.raw`**Why the walk closes at 1.** There are finitely many elements, so two powers agree, $g^i=g^j$ with $i<j$. Cancel $g^i$: then $g^{j-i}=1$. So the first repeat of the walk is 1 itself.

**Why the length divides $n$.** Take the $d$ powers of $g$ and multiply them all by some other element. This gives $d$ new elements, or the same ones again, never a mixture. So $G$ falls into blocks of $d$.

**Why the test works.** Let $d$ be the order of $g$. Always $g^{p-1}=1$, and $g^m=1$ exactly when $d$ divides $m$. If $d<p-1$, then $(p-1)/d$ is a whole number above 1. Take a prime $q$ dividing it. Now $d$ divides $(p-1)/q$, and the test for that $q$ gives 1. If $d=p-1$, no smaller exponent gives 1.

**Why it matters.** Each power costs about as many squarings as $p$ has bits (7.2). A walk through a 2048-bit group would never end. But one must know **all prime factors of $p-1$**. For this reason one often picks a *safe* prime, $p=2q+1$ with $q$ prime: two powers settle everything.`,
      caption: String.raw`**Walk of powers:** press “next element” and watch the length of the loop. It is 1, 2, 11 or 22 for p = 23, never anything else. Take fewer steps to see the order in which numbers are met. Then place the numbers by powers of a generator: every multiplication becomes the same turn of the circle. With 21, which is not prime, no walk reaches all 12 elements.

**Test by factors:** 210 = 2 · 3 · 5 · 7. With only 2 and 3 in use, 70 elements pass and 22 of them are no generators. Switch on 5, then 7. The orange cells vanish. The framed element is the one tested on the right; choose another with the buttons.

**How many are there?** Slide to p = 2311, where p − 1 has five small factors: only 20.78% are generators. For safe primes it is just under one half. On the right, the base 2 of a real 2048-bit group is *not* a generator of all p − 1 elements. Find the smallest that is.`,
      scope: String.raw`The converse “if $d$ divides $n$, some element has order $d$” holds in cyclic groups, not in all groups. Modulo 21 there are 12 units and none of order 12.

**The 2048-bit prime** is group 14 of RFC 3526, which gives the generator 2. That is no mistake: 2 generates the subgroup of order $(p-1)/2$, the squares, and that is the better place to work (7.12). The RFC text does not say in that section that $p$ is a safe prime. We checked $p$ and $(p-1)/2$ with a strong probable-prime test (13 bases), not with a proof. The colours on that panel come from quadratic reciprocity; the line below the picture computes the power itself.

**Given a foreign group.** RFC 7919 says that a client who meets an unknown group would have to check that the modulus is prime, learn the factors of $p-1$, and test both the generator and the received value against each factor. Factoring $p-1$ can be hard, which is why standard groups are published with their structure.

A random try is a generator with chance $\varphi(p-1)/(p-1)$. The dots for $p$ up to 3,000 are exact counts; they are no statement about large primes.`,
      viz: generatorsViz,
    },
    {
      num: '7.10', kind: 'Definition', name: 'Discrete-logarithm, CDH and DDH assumptions',
      deps: ['crypto-7.9', 'crypto-6.1'], see: ['nt-3.5', 'crypto-3.6', 'crypto-3.2'], tags: ['discrete logarithm', 'Diffie–Hellman', 'reductions', 'Logjam'], credit: 'Diffie & Hellman, 1976 (the first two problems); bounds for methods blind to the notation: Nechaev, 1994, and Shoup, 1997, as Boneh reports',
      refs: [KL('9.3.2'), 'Diffie & Hellman 1976, IEEE Trans. Inf. Theory 22, section III', 'Boneh 1998, The Decision Diffie–Hellman Problem', 'Adrian et al. 2015, Imperfect Forward Secrecy (Logjam)', 'Boudot et al. 2020, arXiv 2006.06197', 'NIST SP 800-57 Part 1 Rev. 5, Table 2', 'NIST IR 8547 (October 2026)', 'Wikipedia, Discrete logarithm records (text of 23 December 2026, CC BY-SA 4.0)', 'Nechaev 1994 and Shoup 1997, generic bounds (not read; known from Boneh)', 'Maurer & Wolf (not read; known from Boneh)'],
      links: { '1976 paper': DH, 'decision problem': DDH, logjam: LOGJAM, '795-bit record': 'https://arxiv.org/pdf/2006.06197', records: 'https://en.wikipedia.org/wiki/Discrete_logarithm_records', 'forum report': 'https://bitcointalk.org/index.php?topic=5517607.0', 'key sizes': 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf', transition: 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf' },
      statement: String.raw`A setup algorithm makes a cyclic group with $n$ elements and a generator $g$. Secrets $x,y,z$ are uniform in $\{0,\dots,n-1\}$. An efficient adversary $A$ sees $g$ and plays one of three games.

- **DL:** given $g^x$, find $x$.
- **CDH:** given $g^x,g^y$, find $g^{xy}$.
- **DDH:** given $g^x,g^y$ and $Z$, say whether $Z$ is $g^{xy}$ or a random $g^z$.

Let $A$ say “real” with chance $P_1$ when $Z=g^{xy}$, and with chance $P_0$ when $Z=g^z$. Its DDH **advantage** is
$$\abs{P_1-P_0}.$$

Each **assumption** says: for every efficient $A$ the chance (DL, CDH) or the advantage (DDH) is negligible in the size of the group.

**Proved:** whoever solves DL solves CDH, and whoever solves CDH solves DDH. So
$$\text{DDH}\Rightarrow\text{CDH}\Rightarrow\text{DL}$$
as assumptions: DDH assumes most.`,
      idea: String.raw`**The two reductions.** With $x$ in hand, raise $g^y$ to the power $x$: that is $g^{xy}$. With $g^{xy}$ in hand, compare it with $Z$. A solver that works with chance $\eps$ gives an adversary for the next game with nearly the same success.

**The other way is not known in general.** Diffie and Hellman wrote that they had no proof that hard logarithms make their exchange secure. And DDH can fail while CDH is believed to hold: in the full group $\Z_p^*$ it is broken by one bit (7.12).

**When elements are only names.** Suppose a method can multiply and compare, but cannot use what the elements look like. Everything it computes is $g^{a+bx}$ with $a,b$ it knows. Let the group order $q$ be prime. Two different such expressions agree for **at most one** $x$. So $m$ elements, $g$ and $g^x$ among them, can single out at most $m(m-1)/2$ secrets, and a last guess adds one:
$$\Pr[\text{success}]\le\frac{m(m-1)/2+1}{q}.$$
Success needs $m$ near $\sqrt q$. A table $g^1,\dots,g^{T}$ with $T=m/2$, and $m/2$ jumps of length $T$ from $g^x$, comes within a factor 2 of the ceiling.

**Numbers modulo $p$ are more than names.** They have prime factors, and the number field sieve uses that. No method like it is known for well-chosen elliptic curves.`,
      caption: String.raw`**Three problems:** the orange dots are the powers tried so far; they look like scattered noise. The pale dots are the rest of the map. In a toy group we can draw it, but the search does not know them. Try more exponents until the search hits the blue line. All three questions then turn green. Go back to 40% and ask a helper instead: one who computes 4ˣʸ settles the second and third question, one who recognises it only the third. No proof leads upwards.

**Only names:** raise m. One exponent after another gains in proportion to m, the table in proportion to m². With 64 elements the table finds all 1,019 secrets of the toy group. Every one was really tried. On the right, set the prime order to about 2²²⁴: 2⁶⁰ elements give a chance near 2⁻¹⁰⁶.

**Records:** modulo a prime, logarithms of 795 bits have been found; on curves the list ends near 117 bits. Then raise the number of keys: the long preparation is paid once for the prime, and each further key costs about a minute.`,
      scope: String.raw`**None of the three assumptions is proved.** The toy groups here (53, 233 and 1,019 elements) are far too small for any use. A negligible chance is a statement about growing groups, not about one group.

**Names only.** The ceiling is for methods blind to the notation. It does not say that a certain group is safe. It also needs a **prime** order: when the order has small factors, the logarithm can be found piece by piece (7.12). Boneh reports Shoup’s bound $m^2/q$ for DDH, and, from Maurer and Wolf, for computing CDH with a DDH helper. There are partial converses for certain groups, which we have not read.

**The records** differ in machine, method and kind of prime, so the lines join facts and predict nothing. They come from Wikipedia’s list, which since January 2022 carries a warning that some entries may have been surpassed. We draw only entries larger than all before them. The largest drawn are 795 bits modulo a safe prime (about 3,200 core-years, number field sieve) and 117.35 bits on a binary curve, which is the length of the interval searched. The author of a forum thread of 2024 claims to have solved longer intervals on a 256-bit curve, in a puzzle numbered up to 135; we have not checked this. We leave out a 1024-bit computation of 2016 for a specially prepared prime. Certicom’s 131-bit challenges are listed as unsolved. Preprints of 2026 claim new algorithms for curves; we know them only from search results and checked nothing.

**One prime, many keys.** Logjam: 7 days of preparation for each 512-bit prime, then a median of 70 s for each logarithm, on the authors’ machines. Their figures for 1024 bits are estimates. We add the two times as if done one after another.

**Sizes.** The dashed lines are the least sizes listed for 112 bits of security in SP 800-57 (2020). On a large quantum computer Shor’s algorithm would solve all three problems. NIST’s report of October 2026 deprecates Diffie–Hellman and its curve version after 2030 and disallows them after 2035.`,
      viz: problemsViz,
    },
    {
      num: '7.12', kind: 'Concept', name: 'Prime-order subgroups',
      deps: ['crypto-7.10', 'nt-4.1'], see: ['nt-4.2', 'nt-4.3', 'crypto-3.3'], tags: ['decisional Diffie–Hellman', 'Legendre symbol', 'quadratic residues', 'safe primes'],
      refs: [KL('9.3.3'), 'Boneh 1998, The Decision Diffie–Hellman Problem, section 1.1', 'Kivinen & Kojo 2003, RFC 3526, section 3', 'Adrian et al. 2015 (Logjam), section 3.5', 'NIST SP 800-57 Part 1 Rev. 5, Table 2'],
      links: { 'decision problem': DDH, 'a real group': RFC3526, 'small factors in use': LOGJAM },
      statement: String.raw`Let $p$ be an odd prime and $g$ a generator of $\Z_p^*$. Then $g^{k}$ is a square modulo $p$ exactly when $k$ is even. So the Legendre symbols of $g^x$ and $g^y$ fix that of $g^{xy}$: it is $-1$ only if both are $-1$. An observer who says “real” when $Z$ has the predicted symbol has DDH advantage
$$1-\tfrac12=\tfrac12.$$
**DDH is false in $\Z_p^*$.**

**Remedy.** Let $p=2q+1$ with $p$ and $q$ prime. The squares modulo $p$ form a group of prime order $q$, in which every element except 1 is a generator. There every symbol is $+1$, and the test has advantage 0. DDH is **believed** to hold there for large $p$; it is not proved.

**Messages.** If $p\equiv3\pmod4$, then for each $m$ with $1\le m\le q$ exactly one of $m,\,p-m$ is a square. This codes numbers as squares, and back.`,
      idea: String.raw`**One bit is easy.** The Legendre symbol needs a single power, $a^{(p-1)/2}$, so the last binary digit of $x$ is never hidden in $\Z_p^*$. The digit of $xy$ is the product of the digits. A random $Z$ agrees with the prediction half of the time.

**One half, not one quarter.** An observer who looks at $Z$ alone also gains something: $g^{xy}$ is a square in 3 cases of 4, a random $Z$ in 2 of 4. That gives only $\frac34-\frac12=\frac14$. Comparing with $X$ and $Y$ is better.

**Any small factor leaks.** If a prime $r$ divides the order $n$, raise $X,Y,Z$ to the power $n/r$. That lands in a group of $r$ elements, where logarithms can be found in about $2\sqrt r$ steps. So $x$, $y$ and the exponent of $Z$ are known modulo $r$, and
$$\text{advantage}=1-\tfrac1r.$$
A prime order has no such factor except itself. The same test would then need a full logarithm, about $2\sqrt q$ steps.

**The code.** If $p\equiv3\pmod4$, then $-1$ is not a square (NT 4.3), so $m$ and $-m$ have opposite symbols. The receiver undoes it without any key: take the one of $c,\,p-c$ that is at most $q$.`,
      caption: String.raw`**The leak:** in the whole group the pattern of squares follows even and odd secrets like a floor of tiles. Play 200 rounds: the gold dots settle at 1 and near 0.5. Let the observer look at Z alone, and the advantage falls to 0.25. Then allow only the squares: the picture turns one colour and the advantage is 0.

**Any small factor:** each cell shows x·y modulo r. The observer can find the green value, and a random Z has it with chance 1/r. Raise r: the advantage grows towards 1. What protects us is the work, on the right. It grows only slowly, and reaches about 2¹¹³ steps at 224 bits.

**Messages as squares:** m = 5 is not a square modulo 23. The three boxes show m′, the mask and the number sent, in the colours of the left panel. Read what the observer learns, and try other messages. Then turn on “turn m into a square first”. Choose p = 13 or 29: now a pair holds two squares or none, and the code fails. With p = 31 the code works, but 15 is not prime.`,
      scope: String.raw`**What advantage 0 means.** Only that *this* test sees nothing in the squares. It is no proof of DDH. In our toy groups the full logarithm is quick, so DDH is broken there anyway.

**The conditions differ.** Prime order needs $q=(p-1)/2$ prime. The code needs only $p\equiv3\pmod4$. For a safe prime above 5 the second follows from the first.

**A safe prime is not the only way.** Boneh also lists subgroups of prime order $q$ in $\Z_p^*$ with $q$ much smaller than $p$, elliptic curves of prime order, and some groups whose order has only large prime factors. The rule there is that the order should have no small prime divisor. When $q$ is small beside $p$, $\pm m$ is no longer a code into the subgroup.

**CDH may survive.** Boneh notes that CDH is believed to be hard in $\Z_p^*$ although DDH is false there. The leaked bit matters for schemes that hide a message behind $g^{xy}$, as in the third view, where the secrets are fixed at $x=4$ and $y=7$.

**In practice.** The generator 2 of RFC 3526, group 14, lies in the squares, since that prime leaves 7 when divided by 8. Logjam’s authors found servers whose primes were not safe and whose generators had orders with small factors.

The game uses fixed random numbers, so everyone sees the same rounds. The purple bars are exact counts over all secrets.`,
      viz: subgroupViz,
    },
    {
      num: '7.13', kind: 'Theorem', name: 'Collision-resistant hashing from discrete logarithms',
      deps: ['crypto-7.10', 'crypto-5.6'], see: ['crypto-5.7', 'crypto-5.9', 'crypto-3.6'], tags: ['hash functions', 'collision resistance', 'reductions', 'trapdoors'], credit: 'Chaum, van Heijst & Pfitzmann, 1991 (this form); Damgård, 1987, had one from discrete logarithms at about one exponentiation per bit, as they report',
      refs: [KL('9.4.2'), 'Chaum, van Heijst & Pfitzmann 1991, CRYPTO ’91, LNCS 576, sections 1.4, 3.1 and 3.5 (Lemma 2)', 'Damgård 1987 (not read; known from the paper above)'],
      links: { '1991 paper': CVHP },
      statement: String.raw`Let $G$ be a group of **prime** order $q$ with generator $g$, and let $h$ be a uniform element of $G$. Define for $x_1,x_2\in\{0,\dots,q-1\}$
$$H(x_1,x_2)=g^{x_1}h^{x_2}.$$
**Theorem.** From any two different inputs with the same value one computes $\log_g h$ at once:
$$\log_g h\equiv\frac{x_1-x_1'}{x_2'-x_2}\pmod q.$$
So an algorithm that finds collisions with chance $\eps$ finds discrete logarithms with chance at least $\eps$, in almost the same time. If the discrete-logarithm assumption holds for the way $G$ is made, then $H$ is collision-resistant.

It **shortens** its input only if group elements are written with fewer than $2\log_2 q$ bits.`,
      idea: String.raw`**The equation.** Let $a=\log_g h$, so $h=g^a$. Equal values mean
$$g^{x_1+a x_2}=g^{x_1'+a x_2'},$$
and therefore $x_1-x_1'\equiv a\,(x_2'-x_2)\pmod q$.

**All cases.** If $x_2=x_2'$, the left side is 0 modulo $q$. Both $x_1$ and $x_1'$ lie between 0 and $q-1$, so they are equal, and the inputs were not different. Otherwise $x_2'-x_2$ is not 0 modulo the prime $q$. It has an inverse, and we divide.

**The reduction.** Given a random $h$ whose logarithm is wanted, hand $(g,h)$ to the collision finder. It sees exactly what it always sees. Turn its answer into $a$, and check $g^a=h$.

**In the picture**, the inputs with one digest form a line $x_1+a x_2\equiv c$ that wraps round the square. One step up ($x_2+1$) moves it $a$ places to the left. So its direction gives away the secret, and two points on it are enough.

**The cost.** Work through the bits of both exponents together, with $gh$ prepared. Each pair of bits needs one squaring and, in 3 cases of 4, one multiplication: about $1.75$ operations for 2 bits, or $0.875$ for one.`,
      caption: String.raw`**A collision gives the log:** green cells share the digest of the gold input. Press “next collision” and follow the equation down to log h; any green cell gives the same answer. The blue strip shows which values of a fit what you see. Drag the purple point off the green: now, in a group of prime order, at most one value is ruled out. Then let x₁ run past the order: the first input gets a twin exactly 23 places away in the same row. Jump to it with the button: that collision tells nothing. In the group of 22 elements, which is not prime, some collisions leave 2 or 11 candidates.

**Who chose h?** Slide the size. Random search grows with the square root of the group, and stays hopeless for the largest groups here. The person who made h from an exponent they know moves to a second input in one step: x₁ moves far, x₂ by t only.

**Size and cost:** each column is one bit of both halves. Lengthen the input: with 16 bits in each half the cost for each bit is about 0.85, and for long inputs it tends to 0.875. Then compare the groups on the right. A 256-bit order inside a 2048-bit prime makes the digest *longer* than the input.`,
      scope: String.raw`**The conditions carry the proof.** Inputs must stay below $q$; with larger ones $(x_1,x_2)$ and $(x_1+q,x_2)$ collide for free. A composite order does not break the idea at once: a few candidates can be tried. But the clean division is lost.

**The trapdoor.** Nobody may know $\log_g h$. A person who sets $h=g^a$ can add $at$ to $x_1$ and take $t$ from $x_2$, and gets a collision each time. So $h$ must come from a source that all trust, for example derived in public from a fixed text. The theorem speaks of a random $h$ that the attacker did not choose.

**What it does not give.** Collision resistance is not randomness: $H$ carries its algebra openly, $H(u)\,H(v)=H(u+v)$. It takes inputs of one length; longer messages need a construction such as Merkle–Damgård (5.9). It is also far slower than hash functions like SHA-256, at about one group operation for each message bit.

**The source.** Chaum, van Heijst and Pfitzmann use $\{1,\dots,q\}$ as names for $\Z_p^*$ with $a$ and $-a$ taken as one, for a safe prime $p=2q+1$ (they name the two primes the other way round). They treat $n$ exponents at once, give a proof sketch, and call the case $n=2$ quite easy. In the safe-prime view we count plain numbers modulo $p$, one bit more.

**Numbers.** The orange dots are means of 400 runs each, for orders of 10 to 20 bits; their errors are 2 to 3%. Random search is not the best attack, but finding the logarithm by a generic method also takes about $\sqrt q$ steps (7.10); modulo a prime there are faster ways. A curve point is counted as one coordinate and one extra bit.`,
      viz: hashViz,
    },
  ],
};
