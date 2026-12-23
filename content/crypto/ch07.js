// Cryptography, chapter 7: 7.2, 7.6, 7.7 and 7.8. Views in ch07.viz.js, models in ch07a.model.shared.js, data in ch07.data.shared.js.
import { factoringViz, powerViz, primesViz, rsaViz } from './ch07.viz.js';

const RSA78 = 'https://people.csail.mit.edu/rivest/Rsapaper.pdf', DH76 = 'https://ee.stanford.edu/~hellman/publications/24.pdf', KOCHER = 'https://www.paulkocher.com/doc/TimingAttacks.pdf', FIPS = 'https://nvlpubs.nist.gov/nistpubs/FIPS/NIST.FIPS.186-5.pdf', HAC = 'https://cacr.uwaterloo.ca/hac/about/chap4.pdf', HENINGER = 'https://factorable.net/weakkeys12.extended.pdf', ROCA = 'https://crocs.fi.muni.cz/_media/public/papers/nemec_roca_ccs17_preprint.pdf', BD92 = 'https://link.springer.com/content/pdf/10.1007/3-540-48071-4_26.pdf';
const WIKI = 'https://en.wikipedia.org/wiki/RSA_numbers', RSA250 = 'https://caramba.loria.fr/rsa250.txt', BOUDOT = 'https://arxiv.org/pdf/2006.06197', LU = 'https://cognition.com/blog/factoring-rsa-260', WEIS = 'https://saweis.net/posts/rsa-896.html', SP131 = 'https://nvlpubs.nist.gov/nistpubs/Legacy/SP/nistspecialpublication800-131a.pdf', SP57 = 'https://nvlpubs.nist.gov/nistpubs/SpecialPublications/NIST.SP.800-57pt1r5.pdf', IR8547 = 'https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf', GIDNEY = 'https://arxiv.org/pdf/2505.15917', PINNACLE = 'https://arxiv.org/abs/2602.11457', CAIN = 'https://arxiv.org/abs/2603.28627', CAT = 'https://eprint.iacr.org/2026/2665', GE21 = 'https://arxiv.org/abs/1905.09749', SHOR = 'https://arxiv.org/abs/quant-ph/9508027';
const COCKS = 'https://webarchive.nationalarchives.gov.uk/ukgwa/20081022185524mp_/http://www.cesg.gov.uk/publications/media/notense.pdf', BV98 = 'https://crypto.stanford.edu/~dabo/papers/no_rsa_red.pdf', AM09 = 'https://www.crypto.ethz.ch/publications/files/AggMau09.pdf';
const GUIDE = '(syllabus guide; not read for this page)';

export default {
  collection: 'crypto', chapter: 7,
  title: 'Number theory and hardness assumptions',
  summary: String.raw`Public-key cryptography rests on a gap between two kinds of problem. Some are quick. Powers modulo $N$ take a few thousand multiplications, inverses come from Euclid’s algorithm, the Chinese remainder theorem splits work modulo $N$ into work modulo its primes, and random primes are soon found. Others are believed to be hard: factoring a product of two such primes, taking $e$-th roots modulo $N$, and finding discrete logarithms in a well-chosen cyclic group. This chapter states these beliefs as games with an attacker, so that proofs can use them and one good algorithm can refute them. It shows what is known to follow from what, which groups and key sizes are chosen and why, what records and estimates say, and how one such belief gives a hash function whose collisions are hard to find. Euler’s theorem, the unit groups and elliptic curves have their own lessons in the number theory collection.`,
  items: [
    {
      num: '7.2', kind: 'Algorithm', name: 'Square-and-multiply exponentiation',
      deps: [], see: ['algo-2.12', 'alg-4.28', 'crypto-4.12', 'crypto-7.8'], tags: ['modular exponentiation', 'timing', 'side channel'],
      credit: 'Used for cryptography by Diffie & Hellman, 1976, and Rivest, Shamir & Adleman, 1978; timing attacks: Kocher, 1996',
      refs: [`Katz–Lindell §9.1.2 ${GUIDE}`, 'Rivest, Shamir & Adleman 1978, §VII.A', 'Diffie & Hellman 1976, §III', 'Kocher, CRYPTO ’96, LNCS 1109, 104–113, §2, §9, §10', 'Montgomery 1987, source of the ladder (not read)'],
      links: { 'RSA 1978': RSA78, 'Diffie and Hellman 1976': DH76, 'Kocher’s timing attack': KOCHER },
      statement: String.raw`To compute $x^e \bmod N$, write the exponent $e$ in binary and read the bits from the left. Start with $x$ for the leading 1. For every further bit, **square**; if the bit is 1, also **multiply** by $x$. Reduce modulo $N$ after each operation, so no number ever exceeds $N^2$.

If $e$ has $L$ bits, $w$ of them 1, this takes exactly
$$\underbrace{L-1}_{\text{squarings}}+\underbrace{w-1}_{\text{multiplications}}\ \le\ 2\log_2 e$$
operations. For a random exponent of $L$ bits the mean is $\tfrac32(L-1)$. Multiplying by $x$ again and again takes $e-1$ operations, which is at least $2^{L-1}-1$. The cost of the first method grows with the *length* of $e$, that of the second with its *size*.`,
      idea: String.raw`After some bits are read, the register holds $x^n$, where $n$ is the number that these bits write. One more bit $b$ turns $n$ into $2n+b$, and
$$x^{2n+b}=(x^n)^2\cdot x^b.$$
That is the whole proof, by induction on the bits.

**Fewer multiplications.** Prepare $x,x^3,x^5,\dots,x^{2^k-1}$ in a table with $2^{k-1}$ operations. Then read a window of up to $k$ bits at once and multiply only once for it. A random exponent needs about
$$L-1+\frac{L}{k+1}+2^{k-1}$$
operations. The squarings stay; only the other multiplications get fewer.

**The order of operations.** Both methods do different things for different exponents. If $e$ is a private key, the device does different work for different keys, and time or power use can show it. The **ladder** keeps two registers, $x^n$ and $x^{n+1}$, and performs one multiplication and one squaring for every further bit, whatever the bit is. It costs $2L-1$ operations, always more than bit by bit, and for long exponents more than windows too. Its *order* of operations depends on the length of $e$ only.`,
      caption: String.raw`**Run it:** read the bits one by one and compare the *exponent* column with the bits read so far. At the last bit it equals $e$. Try 1,023, with ten 1-bits, and 512, with one. Change the method: with windows the register waits until a window is complete; the ladder does the same work for every bit.

**Count the work:** at 2,048 bits, half of them ones, compare the three methods and find the best window in the right-hand chart. Then set the share of 1-bits to 0. The table is now wasted, and plain square-and-multiply wins.

**Watch the order:** a device uses a secret exponent. First the onlooker can only count operations: the right-hand chart shows how many exponents share each count. Then let them see the order. Bit by bit, only the secret is left. Compare the windows, and then the two methods whose order is always the same.`,
      scope: String.raw`**Counts.** S is a squaring and M any other multiplication; the first bit is free, and the table is included. Rivest, Shamir and Adleman start from 1 instead of $x$ and so spend two trivial operations more; read literally, their loop breaks the bound $2\log_2 e$ for exponents such as 15. Real cost also depends on the size of $N$ and on how squarings are done.

**Short exponents.** For the public exponent 65,537 the plain method needs 17 operations. A window of 4 bits needs 25, because the table costs more than it saves.

**The third view is a model.** It shows only the order of operations, for toy exponents of 11 bits that an onlooker could also list. A regular order is necessary against this leak, not sufficient: the time of a single operation, or which memory is read, may still depend on the secret. Kocher showed in 1996 how total times alone can reveal an exponent. He wrote that always doing the extra multiplication does *not* make the running time constant. The attack fails if a new secret exponent is used each time. Otherwise he recommends hiding the input with a random factor (blinding), and notes that this too is not proved to stop every timing attack. We make no claim about any product.`,
      viz: powerViz,
    },
    {
      num: '7.6', kind: 'Algorithm', name: 'Generating random primes',
      deps: ['nt-2.8', 'nt-3.12', 'nt-12.8'], see: ['nt-3.11', 'crypto-7.7', 'epi-2.2'], tags: ['primes', 'Miller–Rabin', 'randomness', 'key generation'],
      credit: 'Rivest, Shamir & Adleman, 1978, with the test of Solovay & Strassen; today mostly with that of Miller & Rabin',
      refs: [`Katz–Lindell §9.2.1 ${GUIDE}`, `Katz–Lindell §9.2.2 ${GUIDE}`, 'Rivest, Shamir & Adleman 1978, §VII.B', 'NIST FIPS 186-5 (2023), A.1.3, Table B.1, App. C.1', 'Menezes, van Oorschot & Vanstone, Handbook of Applied Cryptography, Note 4.47, Table 4.3', 'Heninger, Durumeric, Wustrow & Halderman 2012, abstract, §2, §5', 'Nemec, Sys, Svenda, Klinec & Matyas 2017, abstract, §2', 'Brandt & Damgård 1992, abstract', 'Damgård, Landrock & Pomerance 1993, source of the bound (not read; known from FIPS 186-5)'],
      links: { 'RSA 1978': RSA78, 'FIPS 186-5': FIPS, 'Handbook, chapter 4': HAC, 'Shared primes in the wild': HENINGER, 'ROCA 2017': ROCA, 'Incremental search': BD92 },
      statement: String.raw`To get a random prime of $k$ bits: draw a random odd number of $k$ bits, test it, and repeat until one passes.

**How long?** By the prime number theorem about one in $k\ln2$ of all $k$-bit numbers is prime. All of these primes are odd (for $k\ge3$), so among odd numbers it is two in $k\ln2$. The draws are independent, so the number of draws is geometric with mean about
$$\frac{k\ln 2}{2}.$$
For $k=1024$ that is about 355.

**How sure?** The Miller–Rabin test never rejects a prime. A *fixed* composite passes $t$ rounds with independent random bases with probability at most $4^{-t}$.

**How secret?** The prime is only as unpredictable as the random bits that went into it.`,
      idea: String.raw`**Primes are common.** A prime of 1,024 bits is one of about $2^{1013.5}$, yet a few hundred draws find one. Most candidates never reach the costly test: a check with small primes removes them.

**Two different questions.** $4^{-t}$ bounds the chance that a *given* composite passes. We want the chance that a number which *passed* is composite. These are not the same. Among odd numbers of 1,024 bits there are about 354 composites for each prime. If each of them passed one round with chance $1/4$, then of the survivors
$$\frac{354/4}{354/4+1}\approx99\%$$
would be composite. In fact most composites are caught by almost every base. For *random* candidates the error is far smaller than $4^{-t}$: FIPS 186-5 bounds it, and 4 rounds suffice for $2^{-100}$ at 1,024 bits. The $4^{-t}$ rule would ask for 50. But if someone else may have chosen the number, it can be one of the bad composites, and only $4^{-t}$ remains.

**Shared primes.** Suppose two keys $N_1=pq_1$ and $N_2=pq_2$ share a prime. Then $\gcd(N_1,N_2)=p$ opens both, in microseconds, although each alone would be hard to factor.`,
      caption: String.raw`**Draw until prime:** each square is one candidate, in reading order; the small number tells which draw begins the row. Press *Search again* a few times: single searches vary widely, while the gold mean settles near the line. Draw from every number, and the wait doubles; leave out multiples of 2, 3 and 5, and it falls to $8/15$ of that for odd numbers.

**Is it really prime?** Start with 16 bits, where every composite can be examined. Blue is the share that matters; it lies far below red, the worst single composite. Switch to Fermat’s simpler test: the red line now lies far above $4^{-t}$, a limit that holds for Miller–Rabin only. A few composites pass most rounds, and more rounds help little against them. Go on to 1,024 bits, and compare the rounds needed for random numbers with those for numbers an opponent may have chosen.

**Poor randomness:** the devices start with few random bits. Watch how many keys share a prime. Raise the random bits until none does, and read how often such a group would still share one. Go back to 12 bits and switch off the new randomness before the second prime: now whole keys come up twice.`,
      scope: String.raw`**First view.** The seeded generator here is for teaching; never make a key with it. The law is an approximation. The exact mean for 16 bits is 5.41 draws, the formula gives 5.55. “Taken as prime” means five passed rounds, or an exact test up to 32 bits.

**Second view.** For 12, 16 and 20 bits all odd numbers were factored and their false witnesses counted among the bases $1,\dots,n-1$. For 1,024 and 2,048 bits the curve is an upper bound, not the true error; it assumes that candidates are drawn uniformly.

**The standard.** FIPS 186-5 also asks that $p$ is at least $\sqrt2\cdot2^{k-1}$, that $\gcd(p-1,e)=1$, that $p$ and $q$ are not too close, and that a search stops with an error after a set number of tries.

**Third view.** The model gives each device one of $2^b$ equally likely starting states. In 2012 Heninger and others collected public keys from the internet. They obtained the private RSA keys of 64,081 TLS hosts (0.50%) and 2,459 SSH hosts (0.03%), because these shared primes; mostly small devices that made keys right after starting, before enough randomness was gathered. The scan mixes very different devices, so no single $b$ describes it.

**Another failure.** ROCA (2017) was not a lack of random bits from the generator. A chip library built primes of a special form; a 256-bit prime, as used in a 512-bit RSA key, had only 99 bits of entropy. Taking the next prime after a random point is a milder bias. For 20-bit primes we computed a loss of 0.4 bits of entropy.`,
      viz: primesViz,
    },
    {
      num: '7.7', kind: 'Definition', name: 'The factoring assumption',
      deps: ['crypto-6.1'], see: ['crypto-6.2', 'crypto-3.2', 'crypto-7.6', 'qinfo-6.7'], tags: ['factoring', 'key size', 'records', 'quantum computers'],
      credit: 'Hardness of factoring as a basis for keys: Cocks, 1973; Rivest, Shamir & Adleman, 1978. Quantum algorithm: Shor, 1994',
      refs: [`Katz–Lindell §9.2.3 ${GUIDE}`, 'Rivest, Shamir & Adleman 1978, §VII.B, §IX, Table 1', 'Wikipedia, RSA numbers (text of 23 December 2026, CC BY-SA 4.0; list, dates and factors; products checked here)', 'Announcement of RSA-250, 28 February 2020', 'Boudot, Gaudry, Guillevic, Heninger, Thomé & Zimmermann 2020', 'Lu 2026, Factoring RSA-260 (company blog)', 'Weis 2026, RSA-896 (own page)', 'NIST SP 800-131A (2011), Table 2, App. A.2', 'NIST SP 800-57 Part 1 Rev. 5 (2020), Table 2', 'NIST IR 8547 (October 2026), §4, Tables 2 and 4', 'Gidney & Ekerå, Quantum 5, 433 (2021), abstract', 'Gidney 2025 (preprint)', 'Webster, Berent, Chandra, Hockings, Baspin, Thomsen, Smith & Cohen, preprint of February 2026, version 2 of May 2026', 'Cain, Xu, King, Picard, Levine, Endres, Preskill, Huang & Bluvstein, preprint of March 2026 (abstract and resource estimates)', 'Pappalardo and others 2026, ePrint 2026/2665 (abstract)'],
      links: { 'RSA numbers': WIKI, 'RSA 1978': RSA78, 'RSA-250': RSA250, 'RSA-240': BOUDOT, 'RSA-260': LU, 'RSA-896': WEIS, 'NIST 2011': SP131, 'NIST key sizes': SP57, 'NIST plan of 2026': IR8547, 'Gidney and Ekerå': GE21, 'Gidney 2025': GIDNEY, 'Webster et al. 2026': PINNACLE, 'Cain et al. 2026': CAIN, 'Cat qubits 2026': CAT, 'Shor’s algorithm': SHOR },
      statement: String.raw`Fix a method that makes keys: given the security parameter $n$, it draws two random primes $p,q$ of $n$ bits and outputs $N=pq$. Play this **game**. The attacker $A$ is given $N$ and wins if it returns $p'$ and $q'$, both greater than 1, with $p'q'=N$. Its **advantage** is its chance of winning, taken over the random primes and its own coins.

**Factoring is hard** for this method if every probabilistic polynomial-time $A$ has negligible advantage:
$$\Pr[A(N)\text{ wins}]\le\operatorname{negl}(n).$$
This is an *assumption*. Nobody has proved it, and one algorithm would refute it. It speaks of the numbers that the method produces, not of all numbers. Shor’s algorithm factors in polynomial time on a large quantum computer, so against such attackers the assumption is false.`,
      idea: String.raw`**The numbers matter.** Half of all numbers are even, and most have some small factor. The product of two random primes of equal length has none. This makes multiplication of random primes a candidate for a one-way function.

**How hard is it today?** The best known classical method for large $N$ is the number field sieve. A heuristic formula, with its unknown correction left out, puts its work at
$$\exp\Bigl(c\,(\ln N)^{1/3}(\ln\ln N)^{2/3}\Bigr),$$
with $c=(64/9)^{1/3}$. That is far less than $\sqrt N$, and far more than any power of the length.

**The margin did not simply widen.** Against any fixed size it can only shrink, because records only grow. From RSA-100 in 1991 to RSA-896 in 2026 the distance to 2,048 bits fell from 1,718 to 1,152 bits; in estimated work from about $2^{64.5}$ to $2^{35}$. It grew only when the *keys* grew, as with NIST’s move from 1,024 to 2,048 bits.

**Forecasts miss in both directions.** The RSA authors advised 200-digit moduli in 1978, with an estimate of 3.8 billion years at a million operations per second. A 200-digit number fell in 2005. NIST in turn planned in 2005 to leave 1,024 bits by the end of 2010, and in 2011 allowed three more years, because factoring had advanced more slowly than expected and because some widely used protocols still needed 1,024-bit keys.`,
      caption: String.raw`**Play the game:** the attacker simply tries all primes up to a limit. Raise the limit from the left. Random composites fall early; products of two random primes hold out until the primes tried are as long as $p$ and $q$, and then fall together.

**Records and key sizes:** choose *2,048 bits* and move the year from 1992 on. The purple distance shrinks with every record, and the text names its date and source. Then choose *NIST’s smallest size*, which starts in 2005: now the distance jumps up once, in 2014. Last, measure in estimated work.

**Quantum estimates:** set the size and the running time of a machine, and see which published designs it could run. Follow the purple line: fewer qubits, more days. On the right, the smallest of these designs falls by a factor of about 200 between 2019 and 2026. All three papers assume the same error rate and clock.`,
      scope: String.raw`**First view.** The numbers are toys, and trial division is a poor attacker. That it fails says nothing about better ones.

**Records.** “Record” here means an RSA challenge number larger than every one factored before it; other numbers are not counted. For RSA-240, RSA-250, RSA-260 and RSA-896 we read what the authors published; the other dates are from Wikipedia. We multiplied the published factors of every record. The two of September 2026 are known from a company blog and a personal page, not from reviewed papers. RSA-270 has 895 bits, one fewer than RSA-896, so it is no record. The factors that Wikipedia gives for it multiply correctly; its date, 12 November 2026, we could not check at the source. Nobody has announced a factored 1,024-bit RSA challenge number in the sources we read. The author of RSA-260 puts RSA-1024 at 78 times that effort and about \$30 million; the author of RSA-896 calls 1,024-bit keys vulnerable to many actors with data-centre-sized fleets of GPUs. Both say their work brought no better algorithm and does not threaten 2,048 bits.

**Effort** is published in units that cannot be compared: about 2,700 core-years for RSA-250, 13.5 GPU-years for RSA-260, about 30 GPU-years for RSA-896.

**Estimated work** uses the formula above. It ignores hardware, memory and constants. NIST rates 1,024 bits at no more than 80 bits of security, 2,048 at 112 and 3,072 at 128.

**Rules** are those of NIST for new signatures by US federal agencies. The plan of October 2026 covers RSA of every size: deprecated after 2030, disallowed after 2035. For high-value and high-impact federal systems a White House memorandum (OMB M-26-15) sets earlier dates: key establishment by the end of 2030, signatures by the end of 2031.

**Quantum estimates** are calculations; the two later papers are preprints. The points of Webster and others are those of their version of May 2026. The first version, of February, gave 151,000 qubits for a week, 471,000 for a day, and ten hours with a million; the design below 100,000 is in both. Gidney saw no way to reach 100,000 qubits *without changing the physical assumptions*; Webster and others get below it with another code, which needs links between qubits that are not neighbours.

**Fewer qubits are claimed elsewhere** under other assumptions, and are not drawn: 53,000 in the same preprint, if only one gate in ten thousand fails; 11,000 to 14,000 neutral atoms (Cain and others, March 2026), with a cycle a thousand times slower and far longer running times; about 23,000 “cat” qubits for 3.14 days (Pappalardo and others, 2026), if their bits never flip by themselves, or about 45,000 if they flip once an hour.`,
      viz: factoringViz,
    },
    {
      num: '7.8', kind: 'Definition', name: 'The RSA assumption',
      deps: ['nt-2.8', 'crypto-7.7'], see: ['alg-7.5', 'nt-2.4', 'crypto-7.2', 'crypto-3.6'], tags: ['RSA', 'reduction', 'open problem', 'textbook RSA'],
      credit: 'Rivest, Shamir & Adleman, 1978; the case e = N in an internal note by Cocks, 1973, after an idea of Ellis, 1970',
      refs: [`Katz–Lindell §9.2.4 ${GUIDE}`, 'Rivest, Shamir & Adleman 1978, §IX.B–D', 'Cocks, A note on “non-secret encryption”, 20 November 1973', 'Boneh & Venkatesan, Breaking RSA May Be Easier Than Factoring, EUROCRYPT ’98, abstract and §1', 'Aggarwal & Maurer, Breaking RSA Generically Is Equivalent to Factoring, EUROCRYPT 2009, abstract and §1'],
      links: { 'RSA 1978': RSA78, 'Cocks 1973': COCKS, 'Boneh and Venkatesan 1998': BV98, 'Aggarwal and Maurer 2009': AM09 },
      statement: String.raw`Let a key method output $N=pq$ with random primes $p\ne q$, and $e>1$ with $\gcd(e,\varphi(N))=1$, where $\varphi(N)=(p-1)(q-1)$. Play this **game**. Draw $y$ uniformly from the units modulo $N$. Give the attacker $A$ the triple $(N,e,y)$. It wins if it returns $x$ with
$$x^e\equiv y\pmod N.$$
The **RSA assumption** for this method says that every probabilistic polynomial-time $A$ wins with negligible probability.

**With the factors it is easy.** Compute $d$ with $ed\equiv1\pmod{\varphi(N)}$. Then
$$x=y^d\bmod N$$
is the only solution. So if the RSA assumption holds, factoring is hard. **Whether the converse is true is an open question.**`,
      idea: String.raw`**Why $d$ works.** $ed=1+m\varphi(N)$ for some whole $m$. By Euler’s theorem (nt-2.8) $y^{\varphi(N)}\equiv1$, so $(y^d)^e=y^{1+m\varphi(N)}\equiv y$. Uniqueness: raise $x^e\equiv y$ to the power $d$. If $\gcd(e,\varphi(N))>1$ there is no such $d$; some $y$ have several roots, others none.

**$\varphi(N)$ gives the factors.** $N-\varphi(N)+1=p+q$, and $(q-p)^2=(p+q)^2-4N$.

**$d$ gives the factors.** Write $ed-1=2^st$ with $t$ odd. Take a random unit $g$ and square $g^t$ until 1 appears, at the latest after $s$ steps. If the number just before is not $-1$, it is a root of 1 that differs from $\pm1$, and its distance from 1 shares exactly one prime with $N$. This happens for at least half of all $g$: it fails only when 1 appears at the same step modulo $p$ and modulo $q$.

**A box for roots.** It answers one $y$ at a time and never shows $d$. No one knows how to turn it into a factoring method. Boneh and Venkatesan (1998) showed for small $e$ that an *algebraic* reduction would itself factor efficiently, and took this as evidence that RSA may be easier. Aggarwal and Maurer (2009) showed that every *generic ring* algorithm for RSA yields one for factoring, and took this as evidence that the two may be equivalent. Both results concern restricted methods. Neither settles the question.`,
      caption: String.raw`**Find the root:** the gold line is the challenge. With the factors, the root is there at once (green). Without them, raise the share of $x$ tried until a blue dot meets the line. The cubes jump about, so a near miss is no help. Then take the key with the *bad e*: many $y$ have no root, others up to nine, and no $d$ exists.

**What gives what:** go through the five cases from left to right and follow the arrows. For $d$, try other random numbers. Compare the last two cases: with a proper $e$ the step from roots to factors is open; with a bad $e$ it is proved.

**Small messages:** the cube of a short message never reaches $N$, so nothing is reduced and an ordinary cube root undoes it. Lengthen the message past 27 bits, and compare the two attacks on the right. Go back to 20 bits and fill it up with random bits.`,
      scope: String.raw`All numbers are toys that can be factored in a moment. They show the relations, not the hardness. The attacks drawn here, trying every $x$, guessing messages and taking many cube roots, are not the best ones: factoring $N$ is far quicker. We factored the 81-bit $N$ of the third view in about a second.

**One of several assumptions.** The assumption is about a *random* $y$ and one fixed method of making keys. Plain RSA with $e=3$ on a short message fails although the assumption may hold, because the message is far from random. So the assumption alone does not make “textbook” RSA encryption secure; real schemes add random padding, designed with a proof. Our filling with random bits only shows why the cube root stops working.

**A bad e.** In the second view the key has $3\mid p-1$ but $3\nmid q-1$. The box returns one of three roots at random. Two different roots agree modulo $q$ but not modulo $p$, so their difference has the factor $q$.

**History.** J. H. Ellis had proposed encryption without a shared secret in a report of January 1970. Cocks described a way to carry it out, encryption with $C^N \bmod N$, which is the case $e=N$, in a note dated 20 November 1973. The note already says that finding $C$ without the factors is work of order $N$, and factoring work of order $N^{1/4}$. Rivest, Shamir and Adleman wrote in 1978 that finding $e$-th roots without factoring “is not a well-known difficult problem like factoring”, but that they were reasonably confident of its hardness.

**Quantum computers** break the assumption, because they factor (qinfo-6.7).`,
      viz: rsaViz,
    },
  ],
};
