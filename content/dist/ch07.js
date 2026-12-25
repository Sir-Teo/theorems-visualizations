// Distributed Computing, chapter 7: 7.1 to 7.4. Views in ch07.viz.js, models in ch07a.model.shared.js.
import { machineViz, reductionViz, backupViz, quorumViz } from './ch07.viz.js';

const SCH = 'https://www.cs.cornell.edu/fbs/publications/SMSurvey.pdf', RAFT = 'https://raft.github.io/raft.pdf', CT = 'https://www.cs.utexas.edu/~lorenzo/corsi/cs380d/papers/p225-chandra.pdf', NW = 'https://www.avishaiwool.sites.tau.ac.il/_files/ugd/5dd4a3_5e8c89245e0c44c4a9613384b07b0d4e.pdf';

export default {
  collection: 'dist', chapter: 7, title: 'Replication and consensus protocols',
  summary: String.raw`A service survives crashes if several machines hold copies of it and carry out the same commands in the same order. Agreeing on that order is exactly as hard as consensus. The chapter begins with the copies and the order, with the simple scheme of one primary and one backup, and with quorums: sets of servers of which any two share a member. On these stand Paxos, which chooses one value safely although several leaders compete, its repeated form for a whole log, and Raft, which gives the work to one elected leader. Chain replication arranges the servers in a row instead. The last lesson reads the paper in which Paxos was first told, as the story of an invented parliament.`,
  items: [
    {
      num: '7.1', kind: 'Concept', name: 'State machine replication',
      deps: ['dist-3.3', 'dist-5.1'], see: ['dist-6.8', 'dist-5.9'], tags: ['replication', 'state machine', 'determinism'], credit: 'Lamport, 1978 (without failures); Schneider, 1982 (fail-stop) and 1990 (survey)',
      refs: ['Lynch §18.3.3 (syllabus guide; not read for this page)', 'Schneider 1990, Implementing Fault-Tolerant Services Using the State Machine Approach, §§1–3.2 and 8 (in part)', 'Lamport 1978, Time, Clocks, and the Ordering of Events (only the passage on state machines)', 'Ongaro and Ousterhout 2014, In Search of an Understandable Consensus Algorithm, extended version, §8'],
      links: { 'Schneider’s survey': SCH, 'Lamport 1978': 'https://lamport.azurewebsites.net/pubs/time-clocks.pdf', 'requests sent twice': RAFT },
      statement: String.raw`A **state machine** has a state and a set of commands. Each command is a deterministic program that runs as one step: from the state it makes a new state and an answer. So all answers depend only on the sequence of commands.

*Principle.* Let several replicas of one machine fulfil four conditions:
(a) all start in the same state;
(b) every command is deterministic;
(c) every replica that has not failed gets every command;
(d) they carry out the commands in the same order.
Then they pass through the same states
$$s_0\to s_1\to s_2\to\cdots$$
and give the same answers. At one moment they may stand at different places. The states of the slower one are then the beginning of the list of the faster one.

If a crash is always recognised, $t+1$ replicas survive $t$ crashes. If replicas may lie, $2t+1$ are needed, so that the majority of the answers is right.`,
      idea: String.raw`**Why it is true.** Go through the log one entry at a time. If two replicas agree after $k$ entries, entry $k+1$ is the same command, starts from the same state and is deterministic. So they agree after $k+1$ entries.

**When the order does not matter.** Two commands **commute** if both orders give the same end *and* the same answers. Sums commute, and so do writes to different keys. A write and a read of one key do not: the end is the same, but the answer differs. Schneider’s example is a machine that counts votes and announces the first candidate with $M$ votes. If $n$ voters vote once each and $2M>n$, no order is needed. We counted all ballots for two candidates: with 4 voters and $M=2$ the winner depends on the order for 6 of 16 ballots, with $M=3$ for none.

**What hides in a command.** A clock, a sensor or a random number breaks condition (b). The value must be fixed once and written into the log as part of the command.

**The same request twice.** A leader may crash after an entry is safe but before the client hears of it. The client asks again, and the command stands twice in the log. The replicas still agree, but on the wrong thing. The cure: clients number their requests, and the state itself remembers the last number.`,
      caption: String.raw`**Does the order matter?** A starts from 1 and does +3, ×2, −1. Give each replica its own order and compare the ends. A lucky pair of orders proves nothing, so the second panel shows all six. Choose *only sums*: now every order is good. Choose *with a read*: the ends are equal and the answers are not. Then switch to *one log*. **Behind, or wrong?** Each replica stops somewhere in one log. A late replica always stands on the grey path. Now let entry 3 never reach C: C leaves the path. **One log, still wrong:** every replica throws its own die, and the accounts differ although the log is the same. Let the die be thrown once and logged. Then send the last request twice, and let the replicas remember the numbers.`,
      scope: String.raw`**The numbers of replicas count only the copies that do the work.** To agree on the order costs more in a network without time bounds: $2t+1$ servers for $t$ crashes in the majority protocols of this chapter, $3t+1$ with liars in lesson 6.8.

**A late replica is not wrong, but its answer can be old.** Whoever needs the newest value must ask in another way; see lesson 7.3.

**A state can hide a hole.** After a missed entry the state may still equal an earlier one for a while. Replicas therefore compare positions in the log, not only states.

**What is ours.** The commands, the log and the account are small examples. The six orders are all run. “18 of 216” holds for the first tray, three replicas and orders that are all counted once.

**History.** Schneider names Lamport’s paper of 1978 as the first description, for a system without failures. Lesson 3.3 shows that form: one crash stops everybody.`,
      viz: machineViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'Total-order broadcast is equivalent to consensus',
      deps: ['dist-7.1', 'dist-5.7'], see: ['dist-5.1', 'dist-5.11'], tags: ['atomic broadcast', 'reduction', 'consensus'], credit: 'Dolev, Dwork & Stockmeyer, 1987 (consensus from broadcast, credited by Chandra and Toueg); Chandra & Toueg, 1996 (broadcast from consensus)',
      refs: ['Attiya–Welch ch. 8 (syllabus guide; not read for this page)', 'Chandra and Toueg 1996, Unreliable Failure Detectors for Reliable Distributed Systems, §7 to Lemma 7.1.4', 'Dolev, Dwork and Stockmeyer 1987 (only abstract and model read; the reduction is quoted from Chandra and Toueg)'],
      links: { 'Chandra and Toueg 1996': CT },
      statement: String.raw`**Reliable broadcast:** if a correct process sends a message, all correct processes deliver it; if one correct process delivers a message, all correct ones do; nothing is delivered twice or invented. *Correct* means that it never crashes.

**Total-order broadcast** is reliable broadcast with one more promise: if two correct processes both deliver $m$ and $m'$, they deliver them in the same order. It is also called **atomic broadcast**.

*Theorem.* Take an asynchronous system in which processes may crash and do not come back, with reliable channels. Then from any algorithm for consensus one can build total-order broadcast, and the other way round:
$$\begin{gathered}\text{consensus}\\ \Updownarrow\\ \text{total-order broadcast}\end{gathered}$$
The two constructions need no clock and no failure detector. The number of crashes they stand is that of the algorithm one starts from.`,
      idea: String.raw`**Consensus from broadcast.** Everybody broadcasts a proposal. Decide the **first** value delivered. All correct processes have the same first one.

**Broadcast from consensus.** Three parts are needed.
(a) Send every message by *reliable* broadcast: whoever gets it passes it on.
(b) Propose the set of all messages received but not yet delivered to consensus number 1, then 2, and so on.
(c) Deliver the decided **batch**, without what was delivered before, in an order fixed in advance, such as the alphabet.

Each part does work. Without (c) two processes decide the same set and deliver it in two orders. Without (a) one process may know a message of which the others never hear. It proposes; they have nothing to propose. Consensus promises an end only if every correct process proposes, so this one waits for ever.

**A price for both.** By lesson 5.7 no deterministic algorithm solves consensus in an asynchronous system if one process may crash. So none solves total-order broadcast either. A replicated log is as hard as agreeing once, again and again. Failure detectors or random choices are a way out.`,
      caption: String.raw`**Consensus from broadcast:** change the order at A and B; the decision follows the first delivery. Then promise *no order* and change the order at C: only 12 of 36 pairs of orders agree. With *one order, for those that do not crash*, let C crash after one delivery. It may have delivered another value first and told a client. **Broadcast from consensus:** a purple line is one consensus, and the boxes show what each process then delivers. Go through some runs. Choose *as the messages arrived* and press *next run that fails*: same batch, two orders. Go back to the alphabetical order and let A crash with *nobody passes on*: some runs end with a process that waits for ever. With *others pass on* no run fails.`,
      scope: String.raw`**Equivalent does not mean solvable.** It means: a solution of one gives a solution of the other in this model. It says nothing about the cost.

**The promise is weaker than it sounds.** It speaks only of processes that never crash. For a service that sends answers to clients one wants the **uniform** version, which also binds those that crash later. That remark and the example with C are ours, built on the definition.

**Our runs.** Each run draws the next event at random among all possible ones. Consensus is a box here: it ends when every process that is still up has proposed, and picks one of the proposals. Two hundred green squares are a test, not a proof; for two messages we also searched all schedules by machine. When A crashes, it has reached one of the two others.

**Beyond crashes.** Chandra and Toueg say that the equivalence also holds when processes may lie, with a more complex construction, which they leave out.

**One name, two things.** “Atomic” has nothing to do with the atomic registers of chapter 4.`,
      viz: reductionViz,
    },
    {
      num: '7.3', kind: 'Algorithm', name: 'Primary–backup replication',
      deps: ['dist-7.1'], see: ['dist-5.11', 'dist-1.2'], tags: ['primary copy', 'failover', 'split brain'], credit: 'Budhiraja, Marzullo, Schneider & Toueg (specification and lower bounds)',
      refs: ['Attiya–Welch ch. 8 (syllabus guide; not read for this page)', 'Budhiraja, Marzullo, Schneider and Toueg, Optimal Primary-Backup Protocols, pp. 362–365', 'GitHub, October 21 post-incident analysis, 2018', 'Alquraan, Takruri, Alfatafta and Al-Kiswany 2018, An Analysis of Network-Partitioning Failures in Cloud Systems, §§3–4 (in part)', 'Alsberg and Day 1976 (often named as the origin of the idea; not read)'],
      links: { 'the specification': 'https://pages.cs.wisc.edu/~remzi/Classes/739/Papers/92-1265.pdf', 'GitHub’s report': 'https://github.blog/news-insights/company-news/oct21-post-incident-analysis/', 'failures by partition': 'https://usenix.org/system/files/osdi18-alquraan.pdf' },
      statement: String.raw`Clients send every request to one server, the **primary**. It fixes the order, sends each change to the **backups**, and answers. If the primary fails, a backup takes over.

The specification asks that at any moment **at most one** server is primary, that only the primary treats requests, and that breaks in the service are few and of bounded length.

*Lower bounds.* Suppose messages arrive within a known time $\delta$ and clocks agree. To survive $f$ failures one needs at least this many servers $n$:
$$\begin{aligned}\text{crashes:}&\; n>f\\ \text{crashes, lost links:}&\; n>f+1\\ \text{failed sending:}&\; n>f\\ \text{failed receiving:}&\; n>\lfloor 3f/2\rfloor\\ \text{both:}&\; n>2f\end{aligned}$$
Without a known $\delta$ these small numbers do not hold: two servers are then not enough for even one crash.`,
      idea: String.raw`**When may the primary say “done”?** If it answers before the copy has arrived, a crash can erase a write that the client was told is safe. If it waits for the copy, a dead backup stops it.

**Dead or only silent?** With a known $\delta$, silence that lasts long enough proves a crash. Without it, a cut link and a dead server look the same. Then the backup takes over from a primary that still works, and there are two. With two servers each choice loses something:
- go on alone: confirmed writes get lost;
- never go on alone: one crash stops the service.

**Three servers break the tie.** A write counts when two of three hold it. A new primary needs the vote of a second server and starts from the better log of the two. Any two pairs out of three share a server, so nothing confirmed is missed. The old primary cannot confirm alone, and servers refuse its late messages because they carry an old number. For reads it must ask as well.

**A vote alone is not enough.** On 21 October 2018 a link of GitHub was cut for 43 seconds. By the company’s report a tool based on Raft then moved the database primaries to the other coast. Some writes had not been copied, both sides held writes the other lacked, and service was impaired for 24 hours and 11 minutes.`,
      caption: String.raw`**One run on the clock:** P confirms at once, is cut off at 10.5 s, and B takes over 4 s later. Red writes were confirmed, and the last primary lacks them. Make the cut shorter than the waiting time: no takeover, no loss. Set the cut back to 12 s and choose *only when both hold it*: nothing is lost, but there is a long pause. Now take *when 2 of 3 hold it*, and then try the two crashes. **Every schedule:** choose a rule and a question; the first panel shows the shortest story that goes wrong. Only rules 3 and 7 pass all three questions. Rule 3 needs a perfect detector of crashes. Compare rules 6 and 7 for reads.`,
      scope: String.raw`**“Never” means: within our search.** The search covers two writes, one crash, one wrong suspicion, and messages that come late, twice or never. The rule with three servers has 11,036 states. It is a check, not a proof; the proof is the overlap of two pairs. How servers vote and which log wins is the subject of the later lessons.

**The clock picture is a cartoon.** Messages take a fixed time and the backup hears nothing during the cut. The client of each odd write sits on the side of P. When the cut ends after a takeover, writes that only P holds are thrown away. A real operator might try to merge them.

**The table of bounds.** We quote lower bounds, not recipes. For failed receiving the protocol in the paper uses $n>2f$. The paper also bounds the waiting: with crashes only, the primary need not wait, and a change takes at least $f\delta$, if a healthy primary stays primary until something fails.

**How often?** A study of 136 reported failures blamed on cut networks, in 25 systems, found the choice of a leader involved in 39.7%. In 57.4% of *those* two leaders overlapped in time. These are shares of reported failures, not a risk per hour.`,
      viz: backupViz,
    },
    {
      num: '7.4', kind: 'Definition', name: 'Quorum systems',
      deps: ['dist-1.3'], see: ['dist-4.11', 'dist-6.7'], tags: ['quorums', 'load', 'weighted voting'], credit: 'Thomas, 1979 (majorities, credited by Gifford); Gifford, 1979 (votes); Naor & Wool, 1998 (load)',
      refs: ['Attiya–Welch ch. 10 (syllabus guide; not read for this page)', 'Naor and Wool 1998, The Load, Capacity, and Availability of Quorum Systems, §§1.1–1.3, 3.1, 4.1–4.2', 'Gifford 1979, Weighted Voting for Replicated Data, Xerox PARC report CSL-79-14, §§1–3.2 (in part)', 'Thomas 1979, Majority consensus (not read; known from Gifford)'],
      links: { 'Naor and Wool 1998': NW, 'Gifford’s report': 'https://ftp.mirrorservice.org/sites/www.bitsavers.org/pdf/xerox/parc/techReports/CSL-79-14_Weighted_Voting_for_Replicated_Data.pdf' },
      statement: String.raw`Let $U$ be a set of $n$ servers. A **quorum system** is a family of subsets of $U$, called quorums, any two of which have a common server:
$$A\cap B\neq\emptyset$$
for all quorums $A$ and $B$.
If the quorums are all sets of $k$ servers, this holds exactly when $2k>n$. The smallest such $k$ is the **majority** $\lfloor n/2\rfloor+1$. Half is not enough.

For **reading and writing** less will do: every read quorum must meet every write quorum. If the servers have votes, $N$ in all, and a read asks for $r$ and a write for $w$ votes, then
$$r+w>N$$
is enough. To make any two writes meet as well, ask for $2w>N$.

The **load** is the share of all accesses that falls on the busiest server, if quorums are drawn with the best chances. If the smallest quorum has $c$ servers, then
$$\text{load}\ \ge\ \max\!\left(\tfrac1c,\tfrac cn\right)\ \ge\ \tfrac1{\sqrt n}.$$`,
      idea: String.raw`**Why overlap is enough.** Let a write be stored by all servers of a quorum. Every later quorum contains at least one of them, so somebody remembers. No server needs to know which one it is; a version number shows the newest copy.

**Why two sets of $k$ meet.** If they did not, they would need $2k$ different servers, and there are only $n$.

**Other shapes.** In a grid take one full row and one full column. The row of one quorum crosses the column of the other. An $h\times h$ grid has quorums of only $2h-1$ out of $h^2$ servers. Seven servers can be arranged in seven triples such that any two triples share exactly one server.

**Load against safety.** Small quorums spread the work, but in a large grid it becomes ever more likely that every row or every column has a dead server. If each server is down with the same chance $p$, independently, the chance of having no quorum tends to 1 for the grid as it grows. For a majority it tends to 0, provided that $p<\tfrac12$. Naor and Wool give systems that do well in both.

**A fourth server does not help a majority.** Three servers and four both survive any one crash, but with four the majority is 3 and the chance to lose it is larger. Give one of the four servers two votes: now the failure chance is that of three servers, and the load falls to 0.600.`,
      caption: String.raw`**Do any two meet?** With 2 of 4 servers six of the 36 pairs share no server. Raise k to 3: all green. The gold frame is the pair shown; move it with the sliders or click a field. Then look at the other shapes. **Load against failure:** crash servers and watch when the last quorum breaks. Compare *2 of 3*, *3 of 4* and *votes 2, 1, 1, 1*. The purple dots are larger and larger grids: from right to left the load falls, and the failure chance first falls and then rises. Set p above 0.5: now one server beats every majority. **Votes for reads and writes:** the three examples are Gifford’s, with the figures of 1979 beside ours. In example 2 lower w to 2: a read can now miss a write.`,
      scope: String.raw`**All pairs, not some.** One pair that meets proves nothing. The first view therefore checks every pair.

**Two measures of safety.** “Survives any 2 crashes” is about the worst case. “No quorum is left with chance …” assumes that servers fail independently, with the same $p$. Real failures often come together.

**Overlap is not everything.** $r+w>N$ lets a read see the newest *finished* write. It does not order two writers, and it does not make a register atomic; lesson 4.11 shows what more is needed. Gifford asked only for $r+w>N$ and used locks and transactions around it.

**Gifford’s figures.** Each server is down with chance 0.01. Our times are those of the slowest server that must answer. In example 1 Gifford has 65 ms for a read, because the data come from a copy without votes; our rule gives 75 ms, for the server with the vote. His chances are rounded; ours agree with them.

**What is computed.** Failure chances come from all sets of crashed servers, and for grids from an exact formula. Loads are exact: a strategy and a set of weights on the servers prove the same number from both sides. A triangle-like plan as for 7 or 13 servers does not exist for every number.`,
      viz: quorumViz,
    },
  ],
};
