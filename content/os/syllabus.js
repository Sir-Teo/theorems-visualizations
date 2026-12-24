// Syllabus — Computer Architecture and Operating Systems (curated course; see collection.js for references)
//
// Sources consulted (2026-12):
//   Books (contents read online)
//   - OSTEP: Arpaci-Dusseau & Arpaci-Dusseau, Operating Systems: Three Easy Pieces, v1.10 — full chapter list with numbers
//     (4–11 CPU, 13–23 memory, 26–33 concurrency, 36–45 persistence, 52–57 security, appendix on virtual machines):
//     https://pages.cs.wisc.edu/~remzi/OSTEP/
//   - DIS: Matthews, Newhall & Webb, Dive into Systems, v1.2 — full table of contents: https://diveintosystems.org/book/
//   - CS:APP: Bryant & O'Hallaron, Computer Systems: A Programmer's Perspective, 3e — overview page:
//     https://csapp.cs.cmu.edu/3e/home.html (cited at chapter level)
//   - H&P: Hennessy & Patterson, Computer Architecture: A Quantitative Approach, 6e — publisher page and catalogue outline:
//     https://shop.elsevier.com/books/computer-architecture/hennessy/978-0-12-811905-1 (chapter level)
//   - P&H: Patterson & Hennessy, Computer Organization and Design, RISC-V Edition — chapter and section use taken from the
//     Brown and MIT reading lists below (chapter level)
//   - N&S: Nisan & Schocken, The Elements of Computing Systems — the twelve projects: https://www.nand2tetris.org/course
//   - xv6: Cox, Kaashoek & Morris, xv6 book — chapters as used in the MIT 6.1810 schedule below
//   Courses
//   - MIT 6.191 Computation Structures, Fall 2026: https://6191.mit.edu/fall26/schedule
//   - MIT 6.004 Computation Structures, Spring 2017:
//     https://ocw.mit.edu/courses/6-004-computation-structures-spring-2017/pages/calendar/
//   - MIT 6.823 Computer System Architecture, Fall 2005:
//     https://ocw.mit.edu/courses/6-823-computer-system-architecture-fall-2005/pages/calendar/
//   - MIT 6.1810 Operating System Engineering, Fall 2024: https://pdos.csail.mit.edu/6.828/2024/schedule.html
//   - Brown CSCI 1952Y Computer Architecture, Spring 2025: https://cs.brown.edu/courses/csci1952y/2025/schedule.html
//   - Cambridge Part IA Operating Systems, 2023–24: https://www.cl.cam.ac.uk/teaching/2324/OpSystems/
//   Second pass, contents compared with sources the first pass had not used:
//   - Berkeley CS 61C, Fall 2026: https://cs61c.org/ ; Berkeley CS 162, Fall 2026: https://cs162.org/
//   - ETH Zürich, Digital Design and Computer Architecture, Spring 2024: https://safari.ethz.ch/ddca/spring2024/doku.php?id=schedule
//   - Cambridge Part IB Introduction to Computer Architecture, 2023–24: https://www.cl.cam.ac.uk/teaching/2324/IntComArch/
//   - Downey, Think OS: https://greenteapress.com/thinkos/html/index.html
//     Added from them: hardware description and FPGAs (2.12), prefetching (6.9), file descriptors and drivers (7.6), message passing and
//     shared memory (7.10), garbage collection (9.4), readers and writers (10.6), event loops (10.13).
//   Encyclopedia
//   - Wikipedia “Computer architecture”, “Operating system”, “Bélády's anomaly”, “Atlas (computer)”, “TIFRAC”,
//     “Manchester Baby”, “Fugaku (supercomputer)”, “SHAKTI (microprocessor)”
//   Cases and data
//   - Early machines: https://en.wikipedia.org/wiki/TIFRAC ; https://revistapesquisa.fapesp.br/en/the-legacy-of-the-ugly-duckling/
//     (Patinho Feio; the FAPESP magazine gives 4,096 eight-bit words, Wikipedia gives 8 kB — the disagreement is used in 1.2);
//     https://cacm.acm.org/blogcacm/the-mesm-ukraine-beats-russia (MESM, Kyiv);
//     https://museum.ipsj.or.jp/en/computer/dawn/0010.html (FUJIC: 255 words, finished March 1956);
//     https://www.computer-museum.ru/english/setun.htm (Setun: ready December 1958);
//     https://en.wikipedia.org/wiki/CSIRAC (20-bit words); WEIZAC's 40-bit word rests on one source and needs a second
//   - Mars Pathfinder: report by Mike Jones and reply by Glenn Reeves, https://www.cs.cornell.edu/courses/cs614/1999sp/papers/pathfinder.html
//   - Disk failures: Schroeder & Gibson, FAST 2007, https://www.usenix.org/legacy/events/fast07/tech/schroeder.html ;
//     Backblaze drive statistics, https://www.backblaze.com/cloud-storage/resources/hard-drive-test-data
//   - Lottery scheduling, OSDI 1994: https://www.usenix.org/conference/osdi-94/lottery-scheduling-flexible-proportional-share-resource-management
//   - Sixth Edition Unix sources: https://minnie.tuhs.org/cgi-bin/utree.pl?file=V6
//   - Names of open material not opened in this pass (the host refused access; check when the lesson is written):
//     microprocessor trend data by Karl Rupp, the Google and Alibaba cluster traces, the RISC-V manual sources.
// Landmark papers: each citation was checked against its Crossref record (api.crossref.org/works/<doi>).
//   Popek & Goldberg 1974, Goodman 1983, Smith 1981, Coffman et al. 1971, Belady et al. 1969, Hartstein & Puzak 2002,
//   Adams & Agesen 2006, Schroeder et al. 2009 and others are cited in refs without a Paper item, to keep at most three per chapter.
//   Last pages of Amdahl 1967 and Corbató 1962 come from the IEEE/ACM listings; Crossref has first pages only.
//   Wilkes first described microprogramming in a 1951 talk (reprinted, doi:10.1016/0165-6074(81)90018-1), so 4.3 introduces nothing here.
//   The 1974 Unix paper credits fork to the Berkeley GENIE system and I/O calls to Multics, so it introduces 7.6 and 7.8 but not 7.7;
//   Conway 1963 described fork and join earlier.
//   The Goodman DOI and the reprint DOIs were seen in Crossref search results; the 1981 original of Smith was not found there.
//
// Order: machine first (1–6), system second (7–12); each half goes from orientation to depth.
// Left out, and why:
//   - Owned by the atlas already and cited in deps: NAND universality, CMOS switches, the latch, fCV² power (circ); Shannon's
//     switching-circuit paper (cplx); the EDVAC report (toc); Moore's law and the history of machines (tech); IEEE 754 (num);
//     the mutual-exclusion problem, Peterson, the bakery lock, dining philosophers, sequential consistency (dist);
//     LRU competitiveness, Belady's optimal rule, work and span, B-trees, external memory (algo); Hamming codes (info);
//     M/M/1 queues (stoch); side channels against ciphers (crypto).
//   - Left to other new collections: packets and protocols, databases and transactions, software process and testing at large,
//     user interfaces, semiconductor manufacturing, warehouse logistics of data centres.
//   - VLIW, hardware transactional memory, on-chip networks, dataflow machines, RCU, NUMA in detail, printers and terminals,
//     distributed file systems (NFS, AFS): real topics, but second-course ones or better served by networks.
//   - Clock counters that run out (2000, 2038) and least privilege as a design review belong to se; crash recovery of transactions to db.
//   - One-instruction machines (see toc-8.1) and queue locks as a separate lesson (now cited in 10.2).
//   - Attack recipes: Spectre, memory errors and row disturbance are treated through toy models and defences only.
export default {
  collection: 'os',
  chapters: [
    // ───────────────────────────────────────────────────────────── 1
    {
      n: 1,
      title: 'Machines, bits and speed',
      summary: String.raw`A computer is a stack of layers, and each layer hides the one below. At the bottom there are only bits, whose meaning depends on who reads them. This chapter opens the stack, reads raw memory, and asks what it means for one machine to be faster than another. It ends with the physical limits that shaped every processor since about 2005.`,
      items: [
        { num: '1.1', kind: 'Concept', name: 'The layers between a program and silicon', deps: ['circ-4.9', 'tech-11.15'], refs: ['P&H ch. 1', 'N&S introduction'],
          pic: 'Follow one line, total = total + price, down through compiler, instructions, datapath, gates and transistors. Swap a part in any layer and predict which other layers must change: a good interface keeps the damage local.' },
        { num: '1.2', kind: 'Method', name: 'Comparing early machines around the world', deps: ['os-1.1', 'tech-11.14'], refs: ['IPSJ Computer Museum: FUJIC', 'Pesquisa FAPESP: Patinho Feio'],
          pic: 'Sort source cards for the Manchester Baby (1948), CSIRAC (Sydney), MESM (near Kyiv), WEIZAC (Rehovot), FUJIC (built in Japan for lens design), Setun (Moscow, ternary), TIFRAC (Mumbai) and the much later Patinho Feio (São Paulo) by word length, memory and date. Two sources disagree about Patinho Feio’s memory; decide what evidence would settle it, and see how “first” changes with the definition.' },
        { num: '1.3', kind: 'Concept', name: 'The same bits, many meanings', deps: ['os-1.1', 'num-1.1'], refs: ['CS:APP ch. 2', 'DIS §4.1–4.8'],
          pic: 'Read a small hex dump as text, as integers, as a floating-point number, as a colour and as RISC-V instructions, and flip the byte order. Find four bytes that make sense in two readings at once: nothing in memory says which one is meant.' },
        { num: '1.4', kind: 'Definition', name: 'Two’s complement', deps: ['os-1.3', 'nt-2.1'], refs: ['CS:APP ch. 2', 'DIS §4.3'],
          pic: 'Turn a wheel of 2ⁿ bit patterns and place the cut between positive and negative yourself. Try sign-and-magnitude as a rival and count its zeros; only one labelling lets a single adder do both signed and unsigned sums.' },
        { num: '1.5', kind: 'Phenomenon', name: 'Integer overflow: carry and sign', deps: ['os-1.4', 'algo-1.5'], refs: ['DIS §4.5', 'CS:APP ch. 2'],
          pic: 'Add small numbers on an eight-bit wheel and predict two warning lights, carry and overflow: find sums that set neither, either or both. Then break the midpoint step (low + high) / 2 of a binary search with a large enough array, and repair it without using wider numbers.' },
        { num: '1.6', kind: 'Law', name: 'The processor performance equation', deps: ['os-1.1'], refs: ['P&H ch. 1', 'H&P ch. 1'],
          pic: 'Set instruction count, cycles per instruction and clock rate for two machines running the same program, and predict the winner before time is computed. Build a case where the chip with the higher clock loses.' },
        { num: '1.7', kind: 'Method', name: 'Benchmarks and the choice of average', deps: ['os-1.6', 'rca-3.3a'], refs: ['Fleming & Wallace 1986, doi:10.1145/5666.5673', 'H&P ch. 1'],
          pic: 'Three machines run three programs. Switch the reference machine and the kind of average, and make each machine come out “fastest” in turn; the geometric mean of ratios gives a stable ranking, but no longer measures total time.' },
        { num: '1.8', kind: 'Method', name: 'Computer latencies on a human scale', deps: ['os-1.6'], refs: ['H&P ch. 2'],
          pic: 'Stretch one processor cycle to one second, then place register, cache, main memory, flash, disk and a message across the ocean on a calendar by guessing first. The guesses are scored on a log scale; most people miss by a factor of a thousand somewhere.' },
        { num: '1.9', kind: 'Model', name: 'Dennard scaling and the power wall', deps: ['circ-5.13', 'tech-11.18'], refs: ['H&P ch. 1'],
          pic: 'Shrink a transistor by a factor and choose what happens to its voltage. With voltage falling in step, power per area stays level; hold the voltage and the chip’s heat soars, so you must slow the clock, add cores or switch parts off. Public processor data show when designers met this wall.' },
        { num: '1.10', kind: 'Paper', name: 'Design of Ion-Implanted MOSFET’s (Dennard scaling)',
          paper: { authors: 'R. H. Dennard, F. H. Gaensslen, H.-N. Yu, V. L. Rideout, E. Bassous and A. R. LeBlanc', year: 1974, title: 'Design of ion-implanted MOSFET’s with very small physical dimensions',
                   venue: 'IEEE Journal of Solid-State Circuits 9 (5): 256–268', doi: '10.1109/JSSC.1974.1050511' },
          introduces: ['os-1.9'], deps: ['cm-4.10'], refs: [],
          pic: 'Rebuild the paper’s table of scaling results row by row: enter how size, doping and voltage change by κ and derive delay, power and power density. Then add what does not shrink so kindly, leakage below threshold and the resistance of thin wires, and see which rows fail first.' },
        { num: '1.11', kind: 'Model', name: 'Chiplets: one big chip or several small ones?', deps: ['os-1.6', 'prob-3.7.2a', 'manuf-8.11'], refs: ['H&P ch. 1'], pic: 'Split one large processor into two, four or eight smaller chips. Fewer are lost to defects, but every join costs area, energy and time; set defect density and packaging price and find the size at which splitting starts to pay.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 2
    {
      n: 2,
      title: 'From gates to arithmetic and memory',
      summary: String.raw`Gates have no memory and no idea of number. Arranged well, they add, multiply and choose; joined in a loop, they remember. This chapter builds the parts of a processor and meets the cost that rules them all: signals take time to settle. It ends with circuits written as text. It also shows what a wrong table inside an arithmetic unit can do.`,
      items: [
        { num: '2.1', kind: 'Method', name: 'From truth table to circuit: Karnaugh maps', deps: ['logic-2.8', 'circ-4.9'], refs: ['N&S ch. 1', 'P&H App. A'],
          pic: 'Fill in a truth table for a seven-segment digit and circle neighbouring ones on its map. Each bigger loop removes gates from the live circuit; compare your count with the best cover and find a function that no loop can simplify.' },
        { num: '2.2', kind: 'Concept', name: 'Multiplexers, decoders and lookup tables', deps: ['os-2.1'], refs: ['N&S ch. 1', 'P&H App. A'],
          pic: 'Use a multiplexer as a switch, then feed constants into its inputs and turn it into any function of its select lines. Write eight bits into a lookup table to make a small programmable chip vote, add or compare.' },
        { num: '2.3', kind: 'Algorithm', name: 'Full adder and ripple-carry addition', deps: ['os-2.1', 'os-1.4', 'circ-5.12'], refs: ['N&S ch. 2', 'DIS §5.4'],
          pic: 'Chain full adders and add two numbers while the clock advances one gate delay at a time. Hunt for the pair of inputs that makes the carry travel the whole length: that worst case, not the average, sets the speed.' },
        { num: '2.4', kind: 'Algorithm', name: 'Carry lookahead', deps: ['os-2.3', 'cplx-4.11'], refs: ['P&H App. A'],
          pic: 'Mark each bit position as generating, propagating or killing a carry, then combine marks in blocks of your chosen size. Delay and gate count are plotted against ripple carry; find the word length at which the extra gates pay.' },
        { num: '2.5', kind: 'Algorithm', name: 'Binary multiplication: from shift-and-add to trees', deps: ['os-2.4'], refs: ['Booth 1951, doi:10.1093/qjmam/4.2.236', 'Wallace 1964, doi:10.1109/PGEC.1964.263830'],
          pic: 'Multiply by moving shifted rows of dots, then save additions by recoding runs of ones as Booth did. Finally squeeze the dot columns three-to-two in parallel and count the layers: rows disappear by a constant ratio, not one at a time.' },
        { num: '2.6', kind: 'Concept', name: 'The arithmetic logic unit', deps: ['os-2.2', 'os-2.4'], refs: ['N&S ch. 2', 'P&H App. A'],
          pic: 'Six control bits steer one block of gates, as in the Hack computer. Find settings that give x − y, x or y, −1 and x + 1, read off the flag that reports a zero result, and discover why subtraction costs almost nothing once two’s complement is in place.' },
        { num: '2.7', kind: 'Event', name: 'The Pentium division bug (1994)', deps: ['os-2.2', 'num-1.2'], refs: ['Edelman 1997, doi:10.1137/S0036144595293959'],
          pic: 'Divide 4195835 by 3145727 with a digit-by-digit divider whose lookup table can lose entries. Test random pairs and see how rarely the fault shows; then use Thomas Nicely’s idea of cross-checking long sums to catch it, and debate how rare is rare enough.' },
        { num: '2.8', kind: 'Definition', name: 'Edge-triggered flip-flops and registers', deps: ['circ-4.13'], refs: ['N&S ch. 3', 'DIS §5.4'],
          pic: 'Drive a transparent latch and an edge-triggered flip-flop with the same wobbling input. Build a counter from each: the latch version races round its own loop, the flip-flop version takes one clean step per tick.' },
        { num: '2.9', kind: 'Model', name: 'Clock period, setup and hold times', deps: ['os-2.8', 'os-2.3'], refs: ['P&H App. A', 'MIT 6.004 unit 5'],
          pic: 'Place logic between two registers and raise the clock rate until a wrong value is caught. Then shorten one path too far and break the hold rule; slowing the clock cures the first fault but never the second.' },
        { num: '2.10', kind: 'Phenomenon', name: 'Metastability', deps: ['os-2.9', 'stoch-9.1'], refs: ['P&H App. A', 'MIT 6.004 unit 5'],
          pic: 'Let a button press arrive closer and closer to the clock edge until the flip-flop hangs between 0 and 1. Repeat thousands of simulated presses, plot the settling times, and add a second flip-flop: failure becomes astronomically rare but never impossible.' },
        { num: '2.11', kind: 'Method', name: 'Building a controller as a finite-state machine', deps: ['os-2.8', 'toc-2.9'], refs: ['P&H App. A', 'MIT 6.191 L6'],
          pic: 'Draw states for a pedestrian crossing, give them bit codes and let the page build registers and gates. A tester presses the button at awkward moments and looks for two greens; change the coding and compare gate counts.' },
        { num: '2.12', kind: 'Method', name: 'Describing hardware in a language; chips you can rewrite', deps: ['os-2.11', 'os-2.2'], refs: ['Kuon, Tessier & Rose 2008, doi:10.1561/1000000005', 'ETH Digital Design and Computer Architecture 2024, L4–L9'],
          pic: 'Edit a few lines of a small hardware language and see gates and registers appear, all of them working at once rather than line by line. Forget one case and an unwanted latch grows; then fit the design into a field of lookup tables and wires, and shorten the longest path until the clock target is met.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 3
    {
      n: 3,
      title: 'Instruction sets and programs',
      summary: String.raw`An instruction set is a promise between those who build machines and those who write programs. The promise may outlive every machine that first kept it. This chapter writes small programs in a RISC-V subset, packs them into bits, links them and calls functions. It also asks how rich a set of instructions should be, a question that has been argued for more than forty years.`,
      items: [
        { num: '3.1', kind: 'Concept', name: 'The instruction set as a contract', deps: ['os-1.1', 'os-1.6'], refs: ['P&H ch. 2', 'H&P App. A'],
          pic: 'Run one program on a slow, a fast and a deliberately cheating machine that share an instruction set. Write short tests to expose the cheat, and learn which differences — time, heat, hidden registers — the contract allows.' },
        { num: '3.2', kind: 'Paper', name: 'Architecture of the IBM System/360',
          paper: { authors: 'G. M. Amdahl, G. A. Blaauw and F. P. Brooks, Jr.', year: 1964, title: 'Architecture of the IBM System/360', venue: 'IBM Journal of Research and Development 8 (2): 87–101', doi: '10.1147/rd.82.0087' },
          introduces: ['os-3.1'], deps: ['tech-11.15'], refs: [],
          pic: 'Sit in the design meeting: choose 6-bit or 8-bit characters, stack or registers, address size and number formats, with the paper’s arguments for each side. Your choices are then tried on small and large models of the family, and years later on programs that need more addresses.' },
        { num: '3.3', kind: 'Method', name: 'Encoding instructions in bits', deps: ['os-3.1', 'os-1.3'], refs: ['P&H ch. 2', 'RISC-V Unprivileged ISA manual'],
          pic: 'Divide 32 bits among operation, registers and constant; giving more to one field starves another. Pack a short RISC-V program by hand, disassemble a neighbour’s bits, and see why register numbers keep the same place in most formats.' },
        { num: '3.4', kind: 'Concept', name: 'Registers, loads, stores and addressing', deps: ['os-3.3'], refs: ['P&H ch. 2', 'DIS §9.1–9.2'],
          pic: 'Walk through an array and a linked record with only load, add and store. Take registers away one by one and count the extra memory trips that appear.' },
        { num: '3.5', kind: 'Method', name: 'Turning ifs and loops into branches', deps: ['os-3.4'], refs: ['P&H ch. 2', 'DIS §9.4', 'CS:APP ch. 3'],
          pic: 'Translate a loop with a test inside into compare-and-branch instructions, and step through it with a live trace. A checker feeds edge cases such as an empty list; rearrange the code so that each round executes one branch fewer.' },
        { num: '3.6', kind: 'Method', name: 'Stack frames and calling conventions', deps: ['os-3.5', 'algo-5.1'], refs: ['P&H ch. 2', 'CS:APP ch. 3', 'DIS §9.5–9.6'],
          pic: 'Call a recursive function and watch frames grow. Choose which registers the caller and the callee must save; if the two sides follow different rules, a value silently changes, and the trace shows where.' },
        { num: '3.7', kind: 'Method', name: 'Assembling, linking and shared libraries', deps: ['os-3.3', 'os-3.5'], refs: ['CS:APP ch. 7', 'N&S ch. 6'],
          pic: 'Assemble a jump to a label not yet seen, by a second pass or a list of holes to patch. Then join three object files, mending every address that moved, and put the common library outside: programs shrink, but a changed library breaks one of them.' },
        { num: '3.8', kind: 'Model', name: 'Stack, accumulator and register machines', deps: ['os-3.4'], refs: ['H&P App. A', 'N&S ch. 7'],
          pic: 'Compile the same expression for three machine styles and count instructions, bytes and memory visits. Change the expression’s shape and the prices, and find a case in which each style wins.' },
        { num: '3.9', kind: 'Hypothesis', name: 'Are simple instruction sets better? (contested)', deps: ['os-3.8', 'os-1.6'], refs: ['Patterson & Ditzel 1980', 'P&H ch. 2'],
          pic: 'Set how often a compiler can use a complex instruction and how much it slows the clock, and compare run times. Then sort dated claims from the 1980s to the present of x86, ARM and open RISC-V chips such as SHAKTI from IIT Madras: which were about the instruction set, and which about the chip or the market?' },
        { num: '3.10', kind: 'Paper', name: 'The Case for the Reduced Instruction Set Computer',
          paper: { authors: 'David A. Patterson and David R. Ditzel', year: 1980, title: 'The case for the reduced instruction set computer', venue: 'ACM SIGARCH Computer Architecture News 8 (6): 25–33', doi: '10.1145/641914.641917' },
          introduces: ['os-3.9'], deps: ['os-3.2'], refs: [],
          pic: 'Take instruction counts from an invented set of programs and a fixed chip area, and strike rare instructions off the list. Spend the freed area on registers, a cache or a faster clock, as the authors argue one should, and look for the workload that makes your cuts a mistake.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 4
    {
      n: 4,
      title: 'The processor and its pipeline',
      summary: String.raw`A processor fetches an instruction, does what it says, and moves on. Built plainly, every instruction waits for the slowest one. A pipeline overlaps them like loads in a laundry, and then has to deal with instructions that need each other’s results. The chapter ends with the energy that each step costs.`,
      items: [
        { num: '4.1', kind: 'Model', name: 'The single-cycle datapath', deps: ['os-2.6', 'os-2.8', 'os-3.3'], refs: ['P&H ch. 4', 'N&S ch. 5', 'DIS §5.5–5.6'],
          pic: 'Set the control signals for add, load, store and branch until each lights the right path through registers, ALU and memory. The slowest instruction fixes the clock; speed up one block and see whether the whole machine notices.' },
        { num: '4.2', kind: 'Method', name: 'Hardwired control or microprogram', deps: ['os-4.1', 'os-2.11'], refs: ['P&H App. C', 'MIT 6.823 L4'],
          pic: 'Add a new instruction to two machines: in one you redraw gates, in the other you write a few rows of microcode. Count cycles, control bits and the work needed to fix a mistake after the machine is sold.' },
        { num: '4.3', kind: 'Paper', name: 'Micro-programming and the Design of the Control Circuits',
          paper: { authors: 'M. V. Wilkes and J. B. Stringer', year: 1953, title: 'Micro-programming and the design of the control circuits in an electronic digital computer', venue: 'Mathematical Proceedings of the Cambridge Philosophical Society 49 (2): 230–238', doi: '10.1017/S0305004100028322' },
          introduces: [], deps: ['toc-7.14'], refs: [],
          pic: 'Place diodes in a two-part matrix: one half opens gates, the other names the next row. Make the matrix perform an addition and then a conditional step, and see a program appear inside the control unit.' },
        { num: '4.4', kind: 'Model', name: 'The five-stage pipeline', deps: ['os-4.1', 'os-2.9'], refs: ['P&H ch. 4', 'H&P App. C', 'DIS §5.7'],
          pic: 'Cut the datapath into fetch, decode, execute, memory and write-back by placing registers yourself. Unequal cuts waste time; compare the time for one instruction, which gets worse, with the rate of finished instructions, which rises.' },
        { num: '4.5', kind: 'Phenomenon', name: 'Data hazards and forwarding', deps: ['os-4.4'], refs: ['P&H ch. 4', 'H&P App. C'],
          pic: 'Run an instruction that needs the result of the one before it and get a wrong answer. Repair it by waiting, then draw wires that pass the result on early, and find the shortest set of wires that removes most waits.' },
        { num: '4.6', kind: 'Method', name: 'Load–use stalls and reordering code', deps: ['os-4.5'], refs: ['P&H ch. 4', 'H&P App. C'],
          pic: 'Drag instructions into a new order so that no load is followed at once by its user, without changing the answer. The page checks dependences and counts lost cycles; one of the programs cannot be saved by any order.' },
        { num: '4.7', kind: 'Phenomenon', name: 'Control hazards: the price of a branch', deps: ['os-4.4'], refs: ['P&H ch. 4', 'H&P App. C'],
          pic: 'A branch is decided late, so the pipeline has already fetched the next instructions. Choose stall, guess-not-taken or an earlier decision, and measure cycles per instruction as the share of branches grows.' },
        { num: '4.8', kind: 'Model', name: 'How deep should a pipeline be?', deps: ['os-4.7', 'os-1.6'], refs: ['Hartstein & Puzak 2002, doi:10.1145/545214.545217', 'H&P ch. 3'],
          pic: 'Slide the number of stages from 1 to 40. The clock speeds up with falling returns while each wrong guess costs more stages, so run time has a minimum; add energy to the goal and the best depth moves shallower.' },
        { num: '4.9', kind: 'Concept', name: 'Precise exceptions', deps: ['os-4.5', 'os-4.7'], refs: ['P&H ch. 4', 'H&P App. C'],
          pic: 'Let an instruction in mid-pipe divide by zero while younger ones are already ahead. Decide which results to keep and which to erase; a hidden program checks whether it can resume as if instructions had run one at a time.' },
        { num: '4.10', kind: 'Method', name: 'Testing a processor against its specification', deps: ['os-4.9', 'os-3.1'], refs: ['RISC-V Unprivileged ISA manual', 'MIT 6.191 labs'],
          pic: 'A pipelined chip with one hidden bug runs beside a simple reference machine. Write short programs or tune a random generator until their registers disagree, then shrink the failing case to the fewest instructions.' },
        { num: '4.11', kind: 'Phenomenon', name: 'Moving data costs more energy than computing', deps: ['os-4.1', 'circ-5.13'], refs: ['Horowitz 2014, doi:10.1109/ISSCC.2014.6757323'],
          pic: 'Pay for a small program with published energy figures for adds, multiplies, cache reads and memory reads. Try to halve the bill by faster arithmetic and then by fewer memory trips; the second wins by a wide margin.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 5
    {
      n: 5,
      title: 'Doing many things at once',
      summary: String.raw`Modern chips guess, reorder and multiply their work. They predict branches, run instructions as soon as their inputs are ready, and hand the same operation to many lanes at once. All of this must look as if nothing unusual had happened. Two simple laws then tell us how much speed is left to win.`,
      items: [
        { num: '5.1', kind: 'Algorithm', name: 'Two-bit branch prediction', deps: ['os-4.7', 'toc-2.1'], refs: ['P&H ch. 4', 'H&P ch. 3', 'Smith 1981, reprinted doi:10.1145/285930.285980'],
          pic: 'Play the predictor on a hidden stream of taken and not-taken branches, then let one-bit and two-bit counters play against you. Nested loops show why a little stubbornness helps; design a stream that fools the counter every time.' },
        { num: '5.2', kind: 'Algorithm', name: 'Prediction from branch history', deps: ['os-5.1'], refs: ['H&P ch. 3', 'Yeh & Patt 1991, doi:10.1145/123465.123475'],
          pic: 'Give the predictor the last k outcomes as an index into its table and watch it learn repeating patterns. Raise k until learning slows and unrelated branches collide in the table; the best length depends on the program.' },
        { num: '5.3', kind: 'Concept', name: 'True and false dependences; register renaming', deps: ['os-4.5', 'algo-17.2'], refs: ['H&P ch. 3', 'MIT 6.823 L12'],
          pic: 'Draw arrows between instructions that must keep their order. Rename registers and see the false arrows vanish; the longest chain of true ones is a floor on run time that no number of units can break.' },
        { num: '5.4', kind: 'Algorithm', name: 'Tomasulo’s algorithm', deps: ['os-5.3'], refs: ['H&P ch. 3'],
          pic: 'Issue instructions to waiting stations, tag missing operands, and broadcast each result as it is ready. Change unit counts and delays and watch later instructions overtake; then remove the tags and find the wrong answer that follows.' },
        { num: '5.5', kind: 'Paper', name: 'Exploiting Multiple Arithmetic Units (Tomasulo)',
          paper: { authors: 'R. M. Tomasulo', year: 1967, title: 'An Efficient Algorithm for Exploiting Multiple Arithmetic Units', venue: 'IBM Journal of Research and Development 11 (1): 25–33', doi: '10.1147/rd.111.0025' },
          introduces: ['os-5.3', 'os-5.4'], deps: ['os-3.2'], refs: [],
          pic: 'Run a short floating-point loop on a sketch of the System/360 Model 91 with plain busy bits, then with reservation stations and a common data bus. Only four registers are visible to the program; count how many values are really alive.' },
        { num: '5.6', kind: 'Concept', name: 'Speculation and the reorder buffer', deps: ['os-5.4', 'os-5.2', 'os-4.9'], refs: ['H&P ch. 3'],
          pic: 'Let instructions run past an undecided branch and park their results in a queue. When the guess is wrong, flush the queue; retire in order and the visible registers stay honest. Measure how much finished work is thrown away.' },
        { num: '5.7', kind: 'Method', name: 'Vector and SIMD instructions', deps: ['os-3.4', 'os-4.4'], refs: ['H&P ch. 4', 'P&H ch. 6'],
          pic: 'Brighten an image one pixel at a time, then four, then a vector of any length. Add an if inside the loop, a strided access and a dependence between neighbours, and find which of the three really stops the lanes.' },
        { num: '5.8', kind: 'Model', name: 'Graphics processors: threads in lockstep', deps: ['os-5.7'], refs: ['H&P ch. 4', 'P&H App. B', 'DIS §15.1'],
          pic: 'Colour a fractal with groups of lanes that share one program counter. Lanes that finish early must wait; regroup the pixels to raise the useful share, and compare with a few fast cores when every pixel takes a different path.' },
        { num: '5.9', kind: 'Method', name: 'Systolic arrays for matrix products', deps: ['os-4.11', 'ladr-3.41'], refs: ['Kung 1982, doi:10.1109/MC.1982.1653825', 'Jouppi et al. 2017, doi:10.1145/3079856.3080246'],
          pic: 'Push two matrices through a grid of multiply-and-add cells, delaying each row until the right numbers meet. Break the skew and watch the sums go wrong; count how many times each number is read from memory compared with an ordinary loop.' },
        { num: '5.10', kind: 'Law', name: 'Amdahl’s law and Gustafson’s reply', deps: ['os-1.6', 'algo-17.3'], refs: ['H&P ch. 1', 'Gustafson 1988, doi:10.1145/42411.42415', 'DIS §14.4'],
          pic: 'Speed up the parallel part of a job with more and more workers and hit the ceiling 1/s. Then let the job grow with the machine and the ceiling moves away; decide which of the two questions describes rendering a film or answering one search.' },
        { num: '5.11', kind: 'Paper', name: 'Validity of the Single Processor Approach',
          paper: { authors: 'Gene M. Amdahl', year: 1967, title: 'Validity of the single processor approach to achieving large scale computing capabilities', venue: 'Proceedings of the AFIPS Spring Joint Computer Conference: 483–485', doi: '10.1145/1465482.1465560' },
          introduces: ['os-5.10'], deps: ['os-3.2'], refs: [],
          pic: 'The short paper has an argument in words and no formula. Turn its claims about housekeeping work into the equation that now bears Amdahl’s name, then test it on the core counts of recent machines such as Fugaku in Kobe.' },
        { num: '5.12', kind: 'Model', name: 'The roofline model', deps: ['os-5.7', 'os-5.10'], refs: ['Williams, Waterman & Patterson 2009, doi:10.1145/1498765.1498785', 'H&P ch. 4'],
          pic: 'Place a program on a chart of speed against operations per byte moved. A sloping roof is memory, a flat one is arithmetic; choose between faster memory, more lanes and rewritten code, and see that only one of them lifts your point.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 6
    {
      n: 6,
      title: 'Caches and main memory',
      summary: String.raw`Fast memory is small and large memory is slow. Caches hide the gap because programs come back to what they used a moment ago. The reader plays the cache, tunes it, and then rewrites programs so that they fit it. The machine may even fetch data before it is asked. Below the cache lies main memory, which forgets, leaks and sometimes flips a bit.`,
      items: [
        { num: '6.1', kind: 'Phenomenon', name: 'Locality of reference', deps: ['os-1.8', 'os-3.4'], refs: ['CS:APP ch. 6', 'DIS §11.3'],
          pic: 'Compare memory traces of a sort, a matrix product, a linked list and random jumps as dots over time and address. Slide a window along each and count distinct blocks; rank the programs by how kind they will be to a small memory.' },
        { num: '6.2', kind: 'Concept', name: 'Direct-mapped and set-associative caches', deps: ['os-6.1', 'os-2.2'], refs: ['P&H ch. 5', 'CS:APP ch. 6', 'DIS §11.4'],
          pic: 'Split an address into tag, index and offset by moving two cuts, then feed a trace and predict each hit. Two arrays that keep evicting each other in a direct-mapped cache live happily once each set has two places.' },
        { num: '6.3', kind: 'Paper', name: 'Slave Memories and Dynamic Storage Allocation',
          paper: { authors: 'M. V. Wilkes', year: 1965, title: 'Slave Memories and Dynamic Storage Allocation', venue: 'IEEE Transactions on Electronic Computers EC-14 (2): 270–271', doi: '10.1109/PGEC.1965.264263' },
          introduces: ['os-6.2'], deps: ['os-6.1'], refs: [],
          pic: 'Two pages propose a small fast “slave” that keeps copies of words from a large slow store, marked by a few tag bits. Build it from the description, run a loop, and find what must happen when another program takes over.' },
        { num: '6.4', kind: 'Model', name: 'Average memory access time', deps: ['os-6.2'], refs: ['P&H ch. 5', 'H&P App. B'],
          pic: 'Set hit time, miss rate and miss penalty for one, two and three cache levels under a fixed budget. A bigger first level misses less but slows every access; find the split that gives the lowest average.' },
        { num: '6.5', kind: 'Method', name: 'Sorting misses: compulsory, capacity, conflict', deps: ['os-6.4', 'algo-10.8'], refs: ['H&P App. B', 'Hill & Smith 1989, doi:10.1109/12.40842'],
          pic: 'Label each miss by asking whether an endless cache, or a fully associative one, would have missed too. Then grow size, block length or associativity and see which label each change removes, and which it makes worse.' },
        { num: '6.6', kind: 'Method', name: 'Write-through, write-back and dirty blocks', deps: ['os-6.2'], refs: ['P&H ch. 5', 'H&P App. B'],
          pic: 'Send a stream of stores through both policies and count trips to memory. Then let a disk controller read memory behind the cache’s back: the policy that saved traffic now hands out stale data.' },
        { num: '6.7', kind: 'Method', name: 'Loop order and blocking', deps: ['os-6.2', 'algo-15.7', 'ladr-3.41'], refs: ['CS:APP ch. 6', 'DIS §12.3'],
          pic: 'Reorder the three loops of a matrix product and watch cells flash as hits or misses. Then cut the matrices into tiles and hunt for the best tile size; the arithmetic is the same every time, the waiting is not.' },
        { num: '6.8', kind: 'Method', name: 'Measuring a hidden cache by its timings', deps: ['os-6.4', 'os-6.5'], refs: ['CS:APP ch. 6'],
          pic: 'A sealed simulated machine answers only with times. Choose array sizes and strides to run, plot the results, and deduce cache sizes, block length and number of levels before the box is opened. Prefetching and noise can be switched on to mislead you.' },
        { num: '6.9', kind: 'Algorithm', name: 'Prefetching: fetch before you are asked', deps: ['os-6.4', 'os-6.1'], refs: ['H&P ch. 2', 'Jouppi 1990, doi:10.1109/ISCA.1990.134547'],
          pic: 'Program a prefetcher that watches past addresses and guesses the next. Tune how far ahead and how many blocks it fetches for a scan, a strided loop and a linked list; too late saves nothing, too eager pushes out useful data, so score coverage, accuracy and timing together.' },
        { num: '6.10', kind: 'Concept', name: 'Dynamic memory: refresh and open rows', deps: ['circ-5.5', 'os-2.2'], refs: ['P&H ch. 5', 'H&P ch. 2'],
          pic: 'Store bits as charge that leaks away, and refresh the rows before they fade. Then reorder a queue of requests: reading from a row that is already open is quick, and a greedy scheduler can starve somebody.' },
        { num: '6.11', kind: 'Method', name: 'Error-correcting memory and disturbed bits', deps: ['os-6.10', 'info-8.7'], refs: ['Schroeder, Pinheiro & Weber 2009, doi:10.1145/1555349.1555372', 'Kim et al. 2014, doi:10.1109/ISCA.2014.6853210'],
          pic: 'Let random faults, and faults caused by busy neighbouring rows in a toy array, flip stored bits. Add parity, then a code that mends one error and detects two; tune scrubbing and refresh until a year of simulated service passes without a silent error.' },
        { num: '6.12', kind: 'Hypothesis', name: 'Hitting the memory wall (contested)', deps: ['os-6.4', 'os-1.9'], refs: ['Wulf & McKee 1995, doi:10.1145/216585.216588', 'H&P ch. 2'],
          pic: 'Extend two growth curves, processor speed and memory speed, and compute the year when every program waits for memory. Then add what the forecast could not know: larger caches, several cores, stacked memory. Which part of the warning came true?' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 7
    {
      n: 7,
      title: 'The kernel and its processes',
      summary: String.raw`An operating system lends the machine to programs without giving it away. It does this with a few hardware tricks: a mode bit, a trap and a clock. From these come processes, system calls and the Unix habit of building large tools from small ones. How much should live inside the kernel is still debated.`,
      items: [
        { num: '7.1', kind: 'Concept', name: 'What an operating system is for', deps: ['os-1.1', 'os-3.6'], refs: ['OSTEP ch. 2', 'xv6 ch. 1–2', 'DIS ch. 13'],
          pic: 'Run three programs on a bare machine: one writes over another, one never stops, all three need the printer. Fix each trouble with one rule at a time, and find that you have invented an operating system and its costs.' },
        { num: '7.2', kind: 'Principle', name: 'User mode, kernel mode and limited direct execution', deps: ['os-7.1', 'os-4.9'], refs: ['OSTEP ch. 6', 'xv6 ch. 2'],
          pic: 'Let a program run directly on the processor for speed, then take away the right to a few instructions with one mode bit. Try to escape by forging the bit, jumping into the kernel or changing the trap table, and close each hole.' },
        { num: '7.3', kind: 'Method', name: 'Following a system call', deps: ['os-7.2'], refs: ['OSTEP ch. 6', 'xv6 ch. 4', 'CS:APP ch. 8'],
          pic: 'Step through write() from library to trap, table lookup, argument check and return, with registers in view. Pass it a bad pointer and see who must catch it; then batch many small writes and measure the crossing cost you saved.' },
        { num: '7.4', kind: 'Algorithm', name: 'Timer interrupts and the context switch', deps: ['os-7.2', 'os-3.6'], refs: ['OSTEP ch. 6', 'xv6 ch. 7'],
          pic: 'A program loops for ever; set a timer so that the kernel gets the processor back. Save and restore registers by hand to swap two programs; forget one register and find out how much later the damage shows.' },
        { num: '7.5', kind: 'Model', name: 'Process states', deps: ['os-7.4', 'toc-2.1'], refs: ['OSTEP ch. 4', 'DIS §13.2'],
          pic: 'Drive several processes through ready, running and blocked by causing events: a disk read, a timer tick, a child’s end. Keep the processor busy, and create a zombie and an orphan on purpose to see why each state exists.' },
        { num: '7.6', kind: 'Concept', name: 'File descriptors: one interface for many devices', deps: ['os-7.3', 'os-7.5'], refs: ['xv6 ch. 1', 'CS:APP ch. 10', 'OSTEP ch. 39'],
          pic: 'Rewire a program’s numbered inputs and outputs to a file, a screen, a null device or a counter without changing the program. Open one file twice and share it once, predict where each next write lands, then fill in the few calls that a new device driver must supply.' },
        { num: '7.7', kind: 'Invention', name: 'Fork, exec and wait', deps: ['os-7.5', 'os-7.3'], refs: ['OSTEP ch. 5', 'Conway 1963, doi:10.1145/1463822.1463838', 'DIS §13.2'],
          pic: 'Predict the output of small programs that fork, then draw the family tree and list every possible order of lines. Put a few steps between fork and exec to redirect output, and see what the odd split makes easy.' },
        { num: '7.8', kind: 'Invention', name: 'Pipes and small tools', deps: ['os-7.7', 'os-7.6'], refs: ['OSTEP ch. 5', 'xv6 ch. 1', 'DIS §17.12–17.13'],
          pic: 'Join small filters into a pipeline that finds the commonest words in a public-domain book. Shrink the buffer between two stages, forget to close one end, or make the reader quit early, and explain each hang or stop.' },
        { num: '7.9', kind: 'Paper', name: 'The UNIX Time-Sharing System',
          paper: { authors: 'Dennis M. Ritchie and Ken Thompson', year: 1974, title: 'The UNIX time-sharing system', venue: 'Communications of the ACM 17 (7): 365–375', doi: '10.1145/361011.361061' },
          introduces: ['os-7.6', 'os-7.8'], deps: ['os-7.3', 'os-7.7'], refs: ['Unix V6 sources, TUHS archive'],
          pic: 'Use a tiny shell built from only the calls the paper describes, and copy a file to a terminal, a pipe and another file with the same program. Mark which ideas the authors claim as new and which they credit to earlier systems: fork to a Berkeley time-sharing system, the form of input and output calls to Multics.' },
        { num: '7.10', kind: 'Concept', name: 'Messages or shared memory between processes', deps: ['os-7.8', 'os-7.5', 'dist-1.4'], refs: ['DIS §13.4', 'Brinch Hansen 1970, doi:10.1145/362258.362278'],
          pic: 'Move the same data between two processes by copying messages through the kernel or by opening one shared region. Change size and number of transfers to find where each wins; then crash or slow one side and see which design leaves a half-written record or a queue without room.' },
        { num: '7.11', kind: 'Method', name: 'Booting: from reset to the first process', deps: ['os-7.4', 'os-7.7'], refs: ['DIS §13.1', 'xv6 ch. 2'],
          pic: 'Put the steps of start-up in an order that works: each step may use only what earlier ones have prepared. Then add a signature check to every step and find which tampered link it stops, and what it means for owners who want to load their own system.' },
        { num: '7.12', kind: 'Hypothesis', name: 'Monolithic kernel or microkernel? (contested)', deps: ['os-7.3', 'os-7.10'], refs: ['OSTEP ch. 2', 'xv6 ch. 2', 'Liedtke 1995, doi:10.1145/224057.224075'],
          pic: 'Move file system, drivers and paging between kernel and user space, then crash a driver and time a file read. Compare your design with the arguments of Andrew Tanenbaum and Linus Torvalds in their public 1992 exchange, and say what evidence since then supports each side.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 8
    {
      n: 8,
      title: 'Scheduling the processor',
      summary: String.raw`Many programs want the processor and only a few can have it. Every rule for choosing helps someone and hurts someone else. The chapter begins with simple rules, learns to guess the future from the past, and shares by lot and by debt. It ends with deadlines, where late means wrong, and with a fault that struck a spacecraft on Mars.`,
      items: [
        { num: '8.1', kind: 'Definition', name: 'Turnaround, response time and fairness', deps: ['os-7.5'], refs: ['OSTEP ch. 7'],
          pic: 'Arrange five jobs on a chart by hand and watch three meters: turnaround, response and fairness. Improve one and see another fall; write down which meter you would choose for a phone, a payroll run and a shared university machine.' },
        { num: '8.2', kind: 'Theorem', name: 'Shortest job first minimizes the average wait', deps: ['os-8.1', 'algo-10.3'], refs: ['OSTEP ch. 7'],
          pic: 'Start with a convoy: ten short jobs stuck behind a long one that came first. Swap neighbours whenever the longer stands first; the average wait drops at each swap until no swap helps. Then let jobs arrive at different times, or let their lengths be guesses, and find where the promise fails or a long job starves.' },
        { num: '8.3', kind: 'Algorithm', name: 'Round robin and the time slice', deps: ['os-8.1', 'os-7.4'], refs: ['OSTEP ch. 7', 'xv6 ch. 7'],
          pic: 'Shorten the slice until typing feels instant, then keep going until the machine spends its time switching. Find the useful range for a given switching cost, and compare turnaround with shortest job first.' },
        { num: '8.4', kind: 'Algorithm', name: 'Multilevel feedback queues', deps: ['os-8.2', 'os-8.3'], refs: ['OSTEP ch. 8'],
          pic: 'Tune levels, slices and the period of the priority boost so that an editor stays quick beside a long calculation. Then play a selfish program that gives up the processor just in time, and change the accounting rule to defeat it.' },
        { num: '8.5', kind: 'Paper', name: 'An Experimental Time-Sharing System',
          paper: { authors: 'Fernando J. Corbató, Marjorie Merwin-Daggett and Robert C. Daley', year: 1962, title: 'An experimental time-sharing system', venue: 'Proceedings of the AFIPS Spring Joint Computer Conference: 335–344', doi: '10.1145/1460833.1460871' },
          introduces: ['os-8.4'], deps: ['os-7.4'], refs: [],
          pic: 'Schedule several typists on one machine where bringing a program into memory is slow. Start each program at a level set by its size and double its slice as it sinks, as the paper describes, and compare the waiting with a plain queue.' },
        { num: '8.6', kind: 'Algorithm', name: 'Lottery and stride scheduling', deps: ['os-8.3', 'prob-2.4.1'], refs: ['OSTEP ch. 9', 'Waldspurger & Weihl, OSDI 1994'],
          pic: 'Hand out tickets and draw a winner for each slice. Shares are right in the long run and wrong in the short run; switch to stride scheduling, which walks instead of drawing, and compare the error over 10, 100 and 10,000 slices.' },
        { num: '8.7', kind: 'Algorithm', name: 'Fair scheduling by virtual runtime', deps: ['os-8.6', 'algo-5.6'], refs: ['OSTEP ch. 9'],
          pic: 'Always run the task that has had the least weighted time. Give tasks different weights, put one to sleep for a while and wake it with its old count: it takes over the machine. Mend the rule, then add a short deadline for an impatient task, as newer Linux versions do.' },
        { num: '8.8', kind: 'Theorem', name: 'Rate-monotonic scheduling and its 69% bound', deps: ['os-8.1', 'algo-10.3'], refs: ['Liu & Layland 1973'],
          pic: 'Give periodic tasks fixed priorities by their rate and raise the load until a deadline is missed. Hunt for a set that fails although its load is below n(2^(1/n) − 1): there is none. Then find lucky task sets that run safely far above it.' },
        { num: '8.9', kind: 'Theorem', name: 'Earliest deadline first can use the whole processor', deps: ['os-8.8', 'algo-10.6'], refs: ['Liu & Layland 1973'],
          pic: 'Run the task set that just broke the fixed-priority rule under earliest deadline first, up to a load of exactly one. Then push past it: fixed priorities sacrifice the slowest task in order, deadlines let the delay spread everywhere.' },
        { num: '8.10', kind: 'Paper', name: 'Scheduling Algorithms for Multiprogramming (Liu–Layland)',
          paper: { authors: 'C. L. Liu and James W. Layland', year: 1973, title: 'Scheduling Algorithms for Multiprogramming in a Hard-Real-Time Environment', venue: 'Journal of the ACM 20 (1): 46–61', doi: '10.1145/321738.321743' },
          introduces: ['os-8.8', 'os-8.9'], deps: ['os-8.1'], refs: [],
          pic: 'Shift the start times of three periodic tasks and look for the worst moment to be born: all at once. From that critical instant, rebuild the two-task least-bound curve and find its minimum near 83%.' },
        { num: '8.11', kind: 'Phenomenon', name: 'Priority inversion on Mars Pathfinder (1997)', deps: ['os-8.8', 'dist-4.1'], refs: ['Jones and Reeves accounts, 1997', 'Sha, Rajkumar & Lehoczky 1990, doi:10.1109/12.57058'],
          pic: 'Three tasks share a bus lock: weather data (low), radio (medium), bus manager (high). Find the timing in which the middle task keeps the high one waiting until a watchdog resets the craft, then switch on priority inheritance as the engineers did from Earth.' },
        { num: '8.12', kind: 'Method', name: 'Many cores: affinity or balance', deps: ['os-8.3', 'os-6.4', 'algo-17.8'], refs: ['OSTEP ch. 10'],
          pic: 'Keep each job near its warm cache, or move it to an idle core. Set the cost of a cold cache and the unevenness of the load, and find the moment when stealing work pays; then compare one shared queue with one queue per core.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 9
    {
      n: 9,
      title: 'Virtual memory',
      summary: String.raw`Every program believes that it owns a large, tidy memory starting at zero. The belief is false, and it is maintained by tables, a small fast cache of those tables, and a willing disk. This chapter builds the illusion step by step, and looks at who gives memory back. It then overloads it until the machine does nothing but move pages.`,
      items: [
        { num: '9.1', kind: 'Method', name: 'Address spaces: base and bounds', deps: ['os-7.2', 'os-3.7'], refs: ['OSTEP ch. 13, 15'],
          pic: 'Load two copies of one program at different places by adding a base to every address, and stop strays with a bound. Move a running program and change only two numbers; then count the memory wasted between its heap and stack.' },
        { num: '9.2', kind: 'Method', name: 'Segmentation and external fragmentation', deps: ['os-9.1'], refs: ['OSTEP ch. 16'],
          pic: 'Give code, heap and stack their own base and bound and let them grow apart. Start and stop programs until free memory is plentiful but in crumbs, then decide whether compacting is worth the copying.' },
        { num: '9.3', kind: 'Algorithm', name: 'Finding free space: first fit, best fit, buddies', deps: ['os-9.2'], refs: ['OSTEP ch. 17', 'CS:APP ch. 9', 'Bays 1977, doi:10.1145/359436.359453'],
          pic: 'Serve a stream of requests with your own choice of holes, then let first fit, best fit and buddy blocks play the same stream. Write a request sequence that defeats best fit, and compare waste inside blocks with waste between them.' },
        { num: '9.4', kind: 'Algorithm', name: 'Leaks, dangling pointers and garbage collection', deps: ['os-9.3', 'algo-8.1'], refs: ['CS:APP ch. 9', 'Wilson 1992, doi:10.1007/BFb0017182'],
          pic: 'Free blocks by hand in a small object graph and cause a leak, then a pointer to memory that now belongs to someone else. Hand the job to reference counts and defeat them with a cycle; finally mark what can be reached and sweep the rest, choosing how often to pause.' },
        { num: '9.5', kind: 'Invention', name: 'Paging', deps: ['os-9.2', 'os-2.2'], refs: ['OSTEP ch. 18', 'xv6 ch. 3', 'DIS §13.3'],
          pic: 'Cut memory into equal frames and fill in a page table so that a scattered program looks whole. Translate addresses by hand, share one page between two programs, and mark a page read-only to catch a stray write.' },
        { num: '9.6', kind: 'Paper', name: 'One-Level Storage System',
          paper: { authors: 'T. Kilburn, D. B. G. Edwards, M. J. Lanigan and F. H. Sumner', year: 1962, title: 'One-Level Storage System', venue: 'IRE Transactions on Electronic Computers EC-11 (2): 223–235', doi: '10.1109/TEC.1962.5219356' },
          introduces: ['os-9.5', 'os-9.9'], deps: ['os-7.2'], refs: [],
          pic: 'Run a program larger than the core store of the Manchester Atlas, with pages coming from a drum. Replace the paper’s learning rule, which guesses the page not needed for longest, by random choice and compare the drum traffic on loops of different length.' },
        { num: '9.7', kind: 'Method', name: 'Multi-level page tables', deps: ['os-9.5', 'algo-13.8'], refs: ['OSTEP ch. 20', 'xv6 ch. 3'],
          pic: 'Work out the size of a flat table for a 39-bit address space, then fold it into a tree and store only the branches in use. Choose bits per level and page size; the memory saved is paid for in extra steps on each lookup.' },
        { num: '9.8', kind: 'Concept', name: 'The translation lookaside buffer', deps: ['os-9.7', 'os-6.2'], refs: ['OSTEP ch. 19', 'P&H ch. 5'],
          pic: 'Remember recent translations and count the table walks avoided. Step through an array with a stride just past the reach of the buffer and watch the time jump; then switch processes and choose between flushing and tagging.' },
        { num: '9.9', kind: 'Algorithm', name: 'Demand paging and the clock algorithm', deps: ['os-9.5', 'os-7.4', 'algo-12.15', 'algo-10.8'], refs: ['OSTEP ch. 21–22', 'Belady 1966, doi:10.1147/sj.52.0078'],
          pic: 'Bring pages in only when they are touched and choose victims yourself. Compare your faults with the clock hand, exact least-recently-used and the unbeatable rule that knows the future; a loop one page too long ruins two of them.' },
        { num: '9.10', kind: 'Paradox', name: 'Bélády’s anomaly: more memory, more faults', deps: ['os-9.9'], refs: ['OSTEP ch. 22', 'Belady, Nelson & Shedler 1969, doi:10.1145/363011.363155'],
          pic: 'Run the reference string 1 2 3 4 1 2 5 1 2 3 4 5 first-in, first-out with three frames, then four: nine faults become ten. Search for other such strings, and check that least-recently-used never does this because its small memory is always contained in its large one.' },
        { num: '9.11', kind: 'Phenomenon', name: 'Thrashing and the working set', deps: ['os-9.9', 'os-6.1'], refs: ['OSTEP ch. 22', 'Cambridge Part IA OS'],
          pic: 'Admit one more program at a time. Useful work climbs, then collapses as each steals pages the others are about to need. Measure how many pages each touched lately, and use that number to decide who must wait outside.' },
        { num: '9.12', kind: 'Paper', name: 'The Working Set Model for Program Behavior',
          paper: { authors: 'Peter J. Denning', year: 1968, title: 'The working set model for program behavior', venue: 'Communications of the ACM 11 (5): 323–333', doi: '10.1145/363095.363141' },
          introduces: ['os-9.11'], deps: ['os-9.6'], refs: [],
          pic: 'Choose the window τ and plot the size of the working set along a program’s life. Too short a window forgets pages still in use, too long a one hoards; watch the set swell when the program changes phase.' },
        { num: '9.13', kind: 'Method', name: 'Copy-on-write and memory-mapped files', deps: ['os-9.9', 'os-7.7'], refs: ['OSTEP ch. 23', 'xv6 ch. 4', 'CS:APP ch. 9'],
          pic: 'Fork a large process without copying it: both sides share pages marked read-only until one writes. Count the pages saved for different programs, then map a file into memory and see plain loads turn into disk reads.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 10
    {
      n: 10,
      title: 'Threads, locks and shared memory',
      summary: String.raw`Threads share memory, and sharing needs manners. A program that is right a million times may be wrong the next time, because the order of events changed. This chapter builds locks, semaphores and monitors, looks for the ways they fail, and ends by asking whether threads were needed at all. Under them lies hardware that keeps several copies of the same data and does not always agree on the order of writes.`,
      items: [
        { num: '10.1', kind: 'Concept', name: 'Threads and the count of interleavings', deps: ['os-7.5', 'algo-17.5', 'comb-1.10'], refs: ['OSTEP ch. 26', 'CS:APP ch. 12', 'DIS §14.1–14.2'],
          pic: 'Interleave two threads as a path on a grid, with the counter’s load, add and store on each side. Find a path that loses an update; then lengthen the threads and see the number of paths explode while the fatal ones grow rare and hard to catch.' },
        { num: '10.2', kind: 'Method', name: 'Atomic instructions and fair spin locks', deps: ['os-10.1', 'dist-4.1', 'dist-4.2'], refs: ['OSTEP ch. 28', 'Mellor-Crummey & Scott 1991, doi:10.1145/103727.103729'],
          pic: 'Try to build a lock from an ordinary flag and break it. Then use test-and-set or compare-and-swap, one step that no thread can split, hand out numbered tickets so that nobody is passed over, and compare spinning with sleeping when the holder is put aside.' },
        { num: '10.3', kind: 'Definition', name: 'Semaphores and the bounded buffer', deps: ['os-10.2'], refs: ['OSTEP ch. 31', 'Dijkstra 1968, reprinted doi:10.1007/978-1-4757-3472-0_2', 'DIS §14.3'],
          pic: 'Place three semaphores around a buffer shared by producers and consumers, choosing initial values and order. The simulator searches for a lost item, an overrun or a standstill; swapping two innocent-looking lines is enough to freeze it.' },
        { num: '10.4', kind: 'Definition', name: 'Monitors and condition variables', deps: ['os-10.3'], refs: ['OSTEP ch. 30', 'Lampson & Redell 1980, doi:10.1145/358818.358824'],
          pic: 'Put data, lock and waiting room into one object. Use “if” before waiting and it works under Hoare’s rules but fails under Mesa’s, where a woken thread may find the condition gone; change one word to “while” and test again.' },
        { num: '10.5', kind: 'Paper', name: 'Monitors: An Operating System Structuring Concept',
          paper: { authors: 'C. A. R. Hoare', year: 1974, title: 'Monitors: An Operating System Structuring Concept', venue: 'Communications of the ACM 17 (10): 549–557', doi: '10.1145/355620.361161' },
          introduces: ['os-10.4'], deps: ['os-10.3', 'pl-10.13'], refs: [],
          pic: 'Rebuild two of the paper’s examples, the bounded buffer and the disk-head scheduler, inside a monitor. State what must be true whenever nobody is inside, and let a checker look for a wait or signal that breaks it.' },
        { num: '10.6', kind: 'Algorithm', name: 'Readers and writers', deps: ['os-10.4'], refs: ['OSTEP ch. 31', 'Courtois, Heymans & Parnas 1971, doi:10.1145/362759.362813'],
          pic: 'Let many readers into a library catalogue together but every writer in alone. Write the entry rule: if readers always go first, a steady stream of them starves the writer; if writers go first, readers wait. Find a rule that starves nobody, and the share of reads below which a plain lock is just as good.' },
        { num: '10.7', kind: 'Proposition', name: 'Deadlock needs four conditions', deps: ['os-10.2', 'algo-8.12', 'dist-4.6'], refs: ['OSTEP ch. 32', 'Coffman, Elphick & Shoshani 1971, doi:10.1145/356586.356588'],
          pic: 'Drive threads that take locks until a cycle appears in the resource graph. Remove one condition at a time — exclusion, hold-and-wait, no pre-emption, circular wait — and see each cure bring its own price; number the locks to make cycles impossible.' },
        { num: '10.8', kind: 'Algorithm', name: 'The banker’s algorithm', deps: ['os-10.7'], refs: ['OSTEP ch. 32', 'Dijkstra 1968, reprinted doi:10.1007/978-1-4757-3472-0_2'],
          pic: 'Lend a limited stock to customers who have declared their greatest need. Grant a request only if some order still lets everyone finish; find a state that is unsafe though nothing is stuck yet, and ask who could really declare such limits.' },
        { num: '10.9', kind: 'Algorithm', name: 'Cache coherence: the MSI and MESI protocols', deps: ['os-6.6', 'os-10.1'], refs: ['P&H ch. 5', 'Goodman 1983, doi:10.1145/800046.801647', 'Papamarcos & Patel 1984, doi:10.1145/800015.808204'],
          pic: 'Give each core a copy of the same block and issue reads and writes. Move the copies between modified, exclusive, shared and invalid so that no one reads an old value; remove one transition and hunt for the shortest failure.' },
        { num: '10.10', kind: 'Phenomenon', name: 'False sharing', deps: ['os-10.9'], refs: ['H&P ch. 5', 'DIS §14.5'],
          pic: 'Two threads update two different counters and run slower than one thread alone. Slide the counters apart in memory until the traffic stops: they were sharing not data but a cache block.' },
        { num: '10.11', kind: 'Phenomenon', name: 'Store buffers and memory fences', deps: ['os-10.9', 'dist-4.9', 'os-5.6'], refs: ['H&P ch. 5', 'xv6 ch. 6'],
          pic: 'Two cores each set a flag and read the other’s. Common sense allows three results; with store buffers a fourth appears and both read zero. Place as few fences as possible to forbid it, and see Peterson’s lock fail without them.' },
        { num: '10.12', kind: 'Paper', name: 'How to Make a Multiprocessor Computer Correct (Lamport)',
          paper: { authors: 'L. Lamport', year: 1979, title: 'How to Make a Multiprocessor Computer That Correctly Executes Multiprocess Programs', venue: 'IEEE Transactions on Computers C-28 (9): 690–691', doi: '10.1109/TC.1979.1675439' },
          introduces: ['dist-4.9'], deps: ['dist-4.13', 'os-10.9'], refs: [],
          pic: 'Two pages, two requirements. Build a machine in which each core issues requests in program order and each memory unit serves one queue; drop either rule and recreate the paper’s mutual-exclusion failure.' },
        { num: '10.13', kind: 'Method', name: 'A thread for each request, or one event loop?', deps: ['os-10.1', 'os-7.6', 'os-7.4'], refs: ['OSTEP ch. 33', 'CS:APP ch. 12'],
          pic: 'Serve a thousand slow visitors with a thread each, a small pool, or one loop that reacts to whatever is ready. Change waiting time, computing time and cores; then slip one blocking call into the loop and see everybody stop, and cut a handler in two so that nobody has to wait for it.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 11
    {
      n: 11,
      title: 'Devices, disks and file systems',
      summary: String.raw`Files must outlive programs, power cuts and even the devices that hold them. The chapter starts with how a processor talks to a slow device. It then studies disks and flash, spreads data over many drives, and builds a file system. Again and again the reader pulls the plug at the worst moment and looks at what remains.`,
      items: [
        { num: '11.1', kind: 'Method', name: 'Polling, interrupts and direct memory access', deps: ['os-7.4', 'os-6.6'], refs: ['OSTEP ch. 36', 'xv6 ch. 5'],
          pic: 'Serve a keyboard, a disk and a very fast network card. Asking over and over wastes time on the slow one, interrupts drown the processor on the fast one; mix the two and hand large copies to a separate engine.' },
        { num: '11.2', kind: 'Model', name: 'The anatomy of a disk access', deps: ['os-1.8'], refs: ['OSTEP ch. 37', 'CS:APP ch. 6', 'DIS §11.2'],
          pic: 'Add seek, rotation and transfer for reads that are scattered or in sequence. Double the spin speed or the density and see which pattern gains; the same disk can be a hundred times faster when asked politely.' },
        { num: '11.3', kind: 'Algorithm', name: 'Disk scheduling: shortest seek and the elevator', deps: ['os-11.2', 'os-8.2'], refs: ['OSTEP ch. 37'],
          pic: 'Choose the next request for a moving arm and race against first come, first served, nearest first and the elevator. Keep feeding requests near the middle and find the poor request at the edge that nearest first never serves.' },
        { num: '11.4', kind: 'Concept', name: 'Flash memory and write amplification', deps: ['os-11.2', 'qm-3.15'], refs: ['OSTEP ch. 44', 'Masuoka et al. 1984, doi:10.1109/IEDM.1984.190752'],
          pic: 'Flash writes a page at a time but erases a whole block, and wears out. Direct the translation layer that redirects writes and collects garbage; fill the drive to 95% and see one written byte become many, then spread the wear.' },
        { num: '11.5', kind: 'Method', name: 'Disk arrays: striping, mirrors and parity', deps: ['os-11.2', 'crypto-2.9'], refs: ['OSTEP ch. 38'],
          pic: 'Spread blocks over drives as stripes, mirrors or rotating parity, then break a drive and rebuild it by exclusive-or. Compare space, small-write speed and safety, and cut the power between data and parity to find the hidden hole.' },
        { num: '11.6', kind: 'Paper', name: 'A Case for Redundant Arrays of Inexpensive Disks (RAID)',
          paper: { authors: 'David A. Patterson, Garth Gibson and Randy H. Katz', year: 1988, title: 'A case for redundant arrays of inexpensive disks (RAID)', venue: 'Proceedings of the 1988 ACM SIGMOD International Conference on Management of Data: 109–116', doi: '10.1145/50202.50214' },
          introduces: ['os-11.5'], deps: ['info-8.17', 'stoch-9.1'], refs: [],
          pic: 'Replace one large disk by a hundred small ones and compute how soon the first fails. Add check disks and repair time in the paper’s model, compare its five levels for large and small transfers, and then question its assumption that failures are independent.' },
        { num: '11.7', kind: 'Phenomenon', name: 'How disks really fail', deps: ['os-11.6', 'epi-9.1'], refs: ['Schroeder & Gibson, FAST 2007', 'Backblaze drive statistics'],
          pic: 'Turn a data-sheet promise of one million hours into a yearly rate and compare it with published replacement counts from real data centres. Plot failures by age and model from Backblaze’s downloadable records, handle drives that are still running fairly, and see whether a bathtub shape appears.' },
        { num: '11.8', kind: 'Concept', name: 'Inodes, directories and links', deps: ['os-7.3', 'algo-8.1'], refs: ['OSTEP ch. 39–40', 'xv6 ch. 8', 'DIS §17.1'],
          pic: 'Separate a file’s name from the file itself: make hard links, soft links and renames, delete names, and find when the data really goes. Resolve a long path step by step and count the reads that a small cache would save.' },
        { num: '11.9', kind: 'Method', name: 'Where to put the blocks: chains, trees and groups', deps: ['os-11.8', 'os-11.2', 'os-9.2'], refs: ['OSTEP ch. 40–41', 'McKusick et al. 1984, doi:10.1145/989.990'],
          pic: 'Store files as one run, as a linked chain and as an index tree, then read, extend and jump into them. Age the disk with months of simulated use, and place related files near one another as the Berkeley fast file system does.' },
        { num: '11.10', kind: 'Phenomenon', name: 'The write that never reached the disk', deps: ['os-11.8', 'os-6.6'], refs: ['OSTEP ch. 39–40', 'CS:APP ch. 10'],
          pic: 'Save a document, see “done”, and pull the plug at a chosen moment. Data may still sit in a library buffer, the kernel’s cache or the drive; place flush calls and a rename so that either the old or the new version always survives.' },
        { num: '11.11', kind: 'Algorithm', name: 'Crash consistency and journaling', deps: ['os-11.9', 'os-11.10'], refs: ['OSTEP ch. 42', 'xv6 ch. 8'],
          pic: 'Appending one block needs three writes. Crash after any subset and name the damage: lost space, garbage in a file, a block with two owners. Then write the plan to a log first and replay it; leave out the commit mark and break it again.' },
        { num: '11.12', kind: 'Model', name: 'Log-structured storage and its cleaner', deps: ['os-11.9', 'os-11.11'], refs: ['OSTEP ch. 43'],
          pic: 'Turn every change into one long sequential write. Space fills with dead blocks, so steer a cleaner that chooses which segments to empty; its cost climbs steeply as the disk fills, unless hot and cold data are kept apart.' },
        { num: '11.13', kind: 'Paper', name: 'A Log-Structured File System',
          paper: { authors: 'Mendel Rosenblum and John K. Ousterhout', year: 1992, title: 'The design and implementation of a log-structured file system', venue: 'ACM Transactions on Computer Systems 10 (1): 26–52', doi: '10.1145/146941.146943' },
          introduces: ['os-11.12'], deps: ['os-11.9'], refs: [],
          pic: 'Redraw the paper’s curve of write cost against how full the cleaned segments are. Run its simulator’s puzzle: under uneven access a greedy cleaner does worse than expected, and the cost–benefit rule makes segments fall into full and empty ones.' },
        { num: '11.14', kind: 'Method', name: 'Snapshots and end-to-end checksums', deps: ['os-11.11', 'os-9.13', 'dist-8.12'], refs: ['OSTEP ch. 45'],
          pic: 'Never overwrite: copy the changed blocks up to a new root and keep the old root as a snapshot. Then let a drive silently return the wrong block; find which checks catch flipped bits, misplaced writes and lost writes, and mend from the good copy.' },
      ],
    },
    // ───────────────────────────────────────────────────────────── 12
    {
      n: 12,
      title: 'Protection and virtual machines',
      summary: String.raw`A shared machine needs walls. The chapter asks who may do what, studies how walls leak, and shows defences on toy machines only. It then goes one level further and gives each guest a whole pretend computer. Virtual machines, containers and emulators keep strangers apart, and they also keep old programs alive. The last item asks what it takes to prove a kernel correct.`,
      items: [
        { num: '12.1', kind: 'Model', name: 'Access lists and capabilities', deps: ['os-7.2', 'os-11.8'], refs: ['OSTEP ch. 55', 'Dennis & Van Horn 1966, doi:10.1145/365230.365252'],
          pic: 'Fill a table of people against files, then store it by columns as lists or by rows as unforgeable tickets. Lend a file, take the right back and trace who can read it; each storage makes one of these tasks easy and another hard.' },
        { num: '12.2', kind: 'Principle', name: 'Least privilege and splitting a program in two', deps: ['os-12.1'], refs: ['OSTEP ch. 53', 'Saltzer & Schroeder 1975'],
          pic: 'Give a photo program only the rights it needs, run it through its real tasks, and add rights only when it fails. Then let the program be hostile and compare the harm done with the harm under full rights; split it in two and shrink it again.' },
        { num: '12.3', kind: 'Paper', name: 'The Protection of Information in Computer Systems',
          paper: { authors: 'J. H. Saltzer and M. D. Schroeder', year: 1975, title: 'The protection of information in computer systems', venue: 'Proceedings of the IEEE 63 (9): 1278–1308', doi: '10.1109/PROC.1975.9939' },
          introduces: ['os-12.2'], deps: ['os-12.1', 'crypto-1.2'], refs: [],
          pic: 'Judge six everyday designs — a phone lock screen, a hotel key, a school server — against the paper’s eight design principles. Argue for a verdict, repair one design, and find a case in which two principles pull against each other.' },
        { num: '12.4', kind: 'Method', name: 'Memory errors and layered defences', deps: ['os-3.6', 'os-9.5', 'pl-4.5'], refs: ['DIS §9.10', 'CS:APP ch. 3'],
          pic: 'On a toy machine, copy a name that is too long and see it spill over the saved return address. Switch on a canary, non-executable pages, shuffled addresses and bounds checks in turn; see which one only notices, which one only delays, and which one removes the fault.' },
        { num: '12.5', kind: 'Phenomenon', name: 'Leaks through shared caches', deps: ['os-6.8', 'os-12.1', 'crypto-4.12'], refs: ['Lampson 1973, doi:10.1145/362375.362389', 'P&H ch. 5'],
          pic: 'Two walled-off toy programs share only a cache, yet the time of one shows what the other did. Send a word across the wall in simulation, measure its rate and errors, then partition the cache or blur the clock and price the defence.' },
        { num: '12.6', kind: 'Paper', name: 'Spectre Attacks: Exploiting Speculative Execution',
          paper: { authors: 'Paul Kocher, Jann Horn, Anders Fogh, Daniel Genkin, Daniel Gruss, Werner Haas, Mike Hamburg, Moritz Lipp, Stefan Mangard, Thomas Prescher, Michael Schwarz and Yuval Yarom', year: 2019, title: 'Spectre Attacks: Exploiting Speculative Execution', venue: '2019 IEEE Symposium on Security and Privacy (SP): 1–19', doi: '10.1109/SP.2019.00002' },
          introduces: [], deps: ['os-5.6', 'os-12.5'], refs: [],
          pic: 'In a toy processor a wrong guess is undone, but its footprint in the cache stays. Check the instruction-set contract line by line: nothing was broken. Then place barriers in the program and weigh the speed lost against the leak closed.' },
        { num: '12.7', kind: 'Method', name: 'Trap and emulate', deps: ['os-7.2', 'os-7.4'], refs: ['OSTEP appendix: Virtual Machines', 'Goldberg 1973, doi:10.1145/800122.803950'],
          pic: 'Run a whole kernel as an ordinary program: each forbidden instruction traps, and you, the monitor, act it out on a pretend machine. Keep the guest’s idea of its mode and tables consistent, and see how two guests stay unaware of each other.' },
        { num: '12.8', kind: 'Theorem', name: 'The Popek–Goldberg condition for virtualization', deps: ['os-12.7'], refs: ['Popek & Goldberg 1974, doi:10.1145/361011.361073'],
          pic: 'Sort the instructions of a small machine: does it trap in user mode, and does it touch or reveal the machine’s state? If one of the second kind is missing from the first, the promise breaks: write a guest that finds out it is not alone, as happened with the older x86.' },
        { num: '12.9', kind: 'Method', name: 'Two layers of address translation', deps: ['os-12.7', 'os-9.8'], refs: ['OSTEP appendix: Virtual Machines', 'Adams & Agesen 2006, doi:10.1145/1168918.1168860'],
          pic: 'A guest maps pages to what it thinks is real memory; you map that to the truth. Merge both maps into a shadow table that traps on each change, or walk both and count up to 24 memory reads on a miss; the better choice depends on the guest’s habits.' },
        { num: '12.10', kind: 'Concept', name: 'Containers: one kernel, many private worlds', deps: ['os-12.2', 'os-12.7', 'os-8.7'], refs: ['Soltesz et al. 2007, doi:10.1145/1272996.1273025', 'Barham et al. 2003, doi:10.1145/945445.945462'],
          pic: 'Give a process its own view of names, files and process numbers and a cap on memory and processor time, one wall at a time. Compare start time, density and shared risk with virtual machines, and find what one container can still do to its neighbours.' },
        { num: '12.11', kind: 'Method', name: 'Emulation and keeping old software alive', deps: ['os-3.1', 'os-4.10', 'toc-7.9'], refs: ['CHIP-8 Archive (CC0 programs)', 'TUHS archive'],
          pic: 'Write the missing cases of a small CHIP-8 interpreter until a game from the public-domain CHIP-8 Archive runs. Speed it up by translating blocks once and reusing them, then get the timing wrong on purpose and ask what a museum must preserve besides the bits.' },
        { num: '12.12', kind: 'Paper', name: 'seL4: Formal Verification of an OS Kernel',
          paper: { authors: 'Gerwin Klein, Kevin Elphinstone, Gernot Heiser, June Andronick, David Cock, Philip Derrin, Dhammika Elkaduwe, Kai Engelhardt, Rafal Kolanski, Michael Norrish, Thomas Sewell, Harvey Tuch and Simon Winwood', year: 2009, title: 'seL4: formal verification of an OS kernel', venue: 'Proceedings of the 22nd ACM Symposium on Operating Systems Principles (SOSP ’09): 207–220', doi: '10.1145/1629575.1629596' },
          introduces: [], deps: ['os-7.12', 'os-12.1', 'pl-10.8'], refs: [],
          pic: 'Repair the proof of a tiny scheduler against its specification by supplying the missing invariant, and see a checker reject a faulty version. Then sort claims about seL4 into proved, assumed and out of scope: compiler, hardware and timing are not all on the same side.' },
      ],
    },
  ],
};
