// Distributed Computing, chapter 7, part c: 7.7 to 7.9. Views in ch07c.viz.js, models in ch07c.model.shared.js, measured election times in ch07c.data.shared.js.
import { electionViz, raftViz, chainViz } from './ch07c.viz.js';

const RAFT = 'https://raft.github.io/raft.pdf', THESIS = 'https://raw.githubusercontent.com/ongardie/dissertation/master/stanford.pdf';

export default {
  collection: 'dist', chapter: 7,
  items: [
    {
      num: '7.7', kind: 'Algorithm', name: 'Raft leader election',
      deps: ['dist-7.4', 'dist-1.2'], see: ['dist-2.7', 'dist-5.12', 'dist-5.11'], tags: ['Raft', 'leader election', 'randomised time-outs'], credit: 'Ongaro & Ousterhout, 2014',
      refs: ['Attiya–Welch ch. 17 (syllabus guide; not read for this page)', 'Ongaro & Ousterhout 2014, In Search of an Understandable Consensus Algorithm, extended version (sections 5.2, 5.6 and 9 read in part)', 'Ongaro 2014, Consensus: Bridging Theory and Practice, dissertation (chapter 9 to section 9.4 and section 9.6 read in part)', 'Howard & Mortier 2020, Paxos vs Raft, arXiv:2004.05074 (abstract, introduction and section 4)', 'Cloudflare 2020, A Byzantine failure in the real world (time line and conclusions)'],
      links: { 'Raft paper': RAFT, dissertation: THESIS, 'drawings with the measurements': 'https://codeload.github.com/ongardie/dissertation/tar.gz/refs/heads/master', 'Howard & Mortier': 'https://arxiv.org/pdf/2004.05074', 'the outage of 2020': 'https://blog.cloudflare.com/a-byzantine-failure-in-the-real-world/' },
      statement: String.raw`Time is cut into numbered **terms**. The leader sends regular heartbeats. A follower that hears nothing for its time-out, drawn at random from a range, raises its term, votes for itself and asks all others for votes. A server gives at most one vote in a term, to the first that asks and whose log is good enough (7.8). A majority of *all* servers elects, dead ones included.

**Election safety.** If servers only crash, and keep term and vote on disk, each term has at most one leader.

**Split votes.** Let $s$ of $n$ servers be alive with equal logs, time-outs uniform, and a message take the share $\ell$ of the range. A round fails with probability
$$P\bigl(X\ge s-\lfloor n/2\rfloor\bigr),$$
where $X$ counts successes in $s$ trials of chance $\ell$.`,
      idea: String.raw`**Why one leader.** Two majorities of the same servers share a member. That member votes once in a term. So two servers cannot both win it. No clock is used here. Two servers may still think that they lead at one moment, but in different terms.

**Why random.** Servers with equal time-outs would stand together, split the votes, and do so again. With random times one is usually early. Its request needs one message delay. Whoever times out within that delay votes for itself; all others vote for the first.

**The formula.** The first server fails if too many follow within $\ell$. For uniform times this has the same chance as the count above. For $n=5$, $s=4$ it gives 0.06%, 5.2% and 18.1% at $\ell=1\%$, $10\%$ and $20\%$, the values that Ongaro quotes. With only 3 of 5 alive the last one is 48.8%.

**Safety and progress.** Safety needs no timing at all. Progress needs messages much faster than time-outs, and time-outs much shorter than the time between crashes. A wide range makes split votes rare, but makes the first time-out late.`,
      caption: String.raw`**One round:** the ring is the range of time-outs. Everyone inside the orange arc stands too. Press *draw a round without a leader*: it shows one at once, however rare such rounds are. Then set only 3 alive and play 1,000 rounds: the gold dot should land near the curve. **How long it takes:** go through the widths 1, 5, 25, 50 and 150 ms. The median falls and then rises again; the longest trial is shortest at 50 ms. Now try to fit the orange model with one delay: 2.5 ms does well from 5 ms on, but at a width of 1 ms it is about three times too slow. 1.5 ms does better there and fails at 5 ms. Look also at time-outs from T to 2T. **One vote a term:** press *start again* and try to make two leaders in one term. Then switch off the disk and press *next step to two leaders* seven times. With the disk on again, ask for only 2 votes.`,
      scope: String.raw`**The measurements** are Diego Ongaro’s, 2014: five LogCabin servers on gigabit Ethernet, 1,000 crashes of the leader for each range and 100 for 150–150 ms. The time runs from the crash to the first heartbeat of the new leader. We computed the quantiles from the vector drawing of Figure 9.8 (CC BY 3.0 US or CC BY 4.0, Copyright 2014 Diego Ongaro); the figure is also in the paper with John Ousterhout. It is a *worst case on purpose*: heartbeats were sent in step, and two of the four survivors had logs too short to win. For T = 12 ms the text gives a mean of 35 ms and a longest trial of 152 ms. Below that, Ongaro reports, heartbeats came too late and healthy leaders were deposed.

**Our model** uses one fixed delay for every message. The delay is fitted, not measured. At a width of 1 ms the random part of real delays decides, and the model has none. The formula treats one round; after a split vote the time-outs no longer start together, so “a new and equal round” is an approximation.

**Voting is not always enough.** On 2 November 2020 at Cloudflare a half-broken switch cut one of three servers from the leader but not from the third. It kept starting elections, and the store took no writes until the switch recovered six minutes later. Safety held, progress did not. The company’s title says “Byzantine”; its postscript reports the objection that “omission” fits better.

**Disputed.** Raft was designed to be understandable. In a test by its authors 43 students scored 25.7 of 60 points on Raft and 20.8 on Paxos on average. Howard and Mortier hold that much of this comes from the clear presentation rather than from the algorithm.`,
      viz: electionViz,
    },
    {
      num: '7.8', kind: 'Theorem', name: 'Raft log replication and its safety',
      deps: ['dist-7.7', 'dist-7.1'], see: ['dist-1.6', 'dist-6.8', 'dist-5.12'], tags: ['Raft', 'replicated log', 'invariants', 'model checking'], credit: 'Ongaro & Ousterhout, 2014',
      refs: ['Attiya–Welch ch. 17 (syllabus guide; not read for this page)', 'Ongaro & Ousterhout 2014, extended version (Figures 3 and 8, sections 5.4, 8 and 9.2)', 'Ongaro 2015, bug in single-server membership changes, raft-dev list (first message, in part)', 'README of the source of Ongaro’s dissertation'],
      links: { 'Raft paper': RAFT, 'the bug of 2015': 'https://groups.google.com/g/raft-dev/c/t4xj6dJTP6E', 'source of the dissertation': 'https://codeload.github.com/ongardie/dissertation/tar.gz/refs/heads/master' },
      statement: String.raw`The leader writes each command into its log with its term, and copies entries to the others. A follower accepts an entry only if its log agrees with the leader’s just before it; what conflicts is overwritten. A server refuses its vote to a candidate whose log is worse: first the *last term* counts, then the length.

**Commit rule.** A leader commits an entry of its **own** term once a majority stores it. Everything before it is then committed too.

*Theorem.* Let servers fail only by crashing, keep term, vote and log on disk, and let the set of servers be fixed. Then:

- two logs with an entry of equal index and term agree up to it;
- an entry committed in a term is in the log of every leader of later terms;
- no two servers apply different commands at one index.

No timing is needed.`,
      idea: String.raw`**Logs match** by induction. One leader per term writes one entry per index, and the check before each copy carries the agreement one step further.

**Committed entries last.** Suppose a later leader lacks a committed entry, and take the *first* such leader U. A majority stored the entry, a majority elected U, so some voter did both. It stored first; afterwards its term would have been too high. It still had the entry when it voted, since all leaders in between had it. It found U’s log at least as good. If the last terms are equal, U’s log is at least as long and matches, so U has the entry. If U’s last term is larger, it was written by a leader that had the entry, and by matching U has it too. Either way a contradiction.

**Why the own term.** An old entry on a majority may still lose. A server with a *later* last term can win votes from servers that store it, and overwrite it. Raft’s authors show this in their Figure 8. A new entry on top closes that way: then a majority has the newer last term.

A new leader does not know at once which old entries are committed. So it first writes an empty entry of its own term. This also keeps the rule from blocking old entries for ever.`,
      caption: String.raw`**Raft’s Figure 8:** you start where entry 2 is on three of five servers. Step on: S5 wins term 5 and overwrites it. Under Raft it was never committed. Switch to *any entry*: now the same steps break two laws. Then let S1 crash *after that*: S5 gets no majority, because S2 and S3 have the better log. **Break a rule:** choose a rule and step back to see the shortest failure we found by trying everything. Compare it with random runs. The first rule breaks so rarely that hundreds of runs may show nothing. **Your own moves:** you are in the middle of Figure 8. Choose a server, then a move. Try to lose entry 2 for ever once S1 has committed an entry of term 4. Change the rules: the same moves are played again.`,
      scope: String.raw`**How this was checked here.** We tried every order of moves for 3 servers: elections with any set of voters asked, writing, copying, crashes with restart. With 3 terms and logs of 2 entries there are 48,432 states, with 4 terms 220,575: no law fails. The broken rules fail after 7, 4, 6 and 6 moves. A committed entry is really replaced after 8, 6 and 9 moves for the first three; for the last rule we show 7 moves, to a leader without a committed entry. This is a check for small cases, not a proof.

**Simplified.** A request and its answer are one move, so late and repeated messages are missing. They matter: a follower must cut its log *only* at a conflict, or an old message can erase entries. The page shows what the leader knows; followers learn of a commit later.

**Not promised.** Uncommitted entries may vanish or survive. A client without an answer does not know. An old leader that is cut off may answer reads with old data, unless it first hears from a majority.

**How far it is proved.** The authors give an informal proof and a specification in TLA+ of about 400 lines. The README of the dissertation reports a full machine-checked proof of safety for the basic algorithm by the Verdi team, 2015; we did not open it. *Changing the set of servers* is another matter. Ongaro announced in 2015 a real error in the rule for changing one server at a time. From $\{1,2,3,4\}$, two rival changes can lead to the disjoint majorities $\{2,3\}$ of $\{2,3,4\}$ and $\{1,4,5\}$ of $\{1,2,3,4,5\}$. Huanchen Zhang had found it in a class project at Carnegie Mellon with Brandon Amos. The cure: a leader first commits an entry of its own term.`,
      viz: raftViz,
    },
    {
      num: '7.9', kind: 'Algorithm', name: 'Chain replication',
      deps: ['dist-7.1'], see: ['dist-4.8', 'dist-4.11', 'dist-5.11'], tags: ['replication', 'strong consistency', 'throughput'], credit: 'Van Renesse & Schneider, 2004; reads at every server (CRAQ): Terrace & Freedman, 2009',
      refs: ['Attiya–Welch ch. 10 (syllabus guide; not read for this page)', 'Van Renesse & Schneider 2004, Chain Replication for Supporting High Throughput and Availability, OSDI (sections 1, 3, 4 and 5.1–5.3)', 'Terrace & Freedman 2009, Object Storage on CRAQ, USENIX ATC (introduction and section 2.3 in part)'],
      links: { 'chain replication': 'https://www.usenix.org/legacy/publications/library/proceedings/osdi04/tech/full_papers/renesse/renesse.pdf', CRAQ: 'https://www.usenix.org/legacy/event/usenix09/tech/full_papers/terrace/terrace.pdf' },
      statement: String.raw`The servers stand in a line. Updates enter at the **head**. Each server applies them and passes them on in order. The **tail** answers all requests, updates and reads.

*Assume* that links lose nothing and keep the order, that a crashed server stops for good, that every crash is noticed and no living server is taken for dead, and that a master, which does not fail, tells all who is head and tail.

Then all requests take effect in the order in which the tail handles them: every read sees all updates confirmed before it began. The service survives $t-1$ crashes of $t$ servers. The reason is an invariant: if $i$ stands before $j$,
$$\text{history}_j\ \text{is a beginning of}\ \text{history}_i.$$`,
      idea: String.raw`**Repair.** An update is confirmed when the tail has it, and then every server has it.

- *The head dies.* The next server becomes head. Updates that only the old head knew vanish. None was confirmed.
- *The tail dies.* The server before it becomes tail. It knows at least as much, so more updates count as done.
- *A middle server dies.* The chain is closed around it. But updates may have died with it. So the server before the gap keeps a list of what it has sent and not seen acknowledged. It sends again what the next one lacks. Without that, later updates arrive and earlier ones never do.

**Why reads at the tail.** Any other server may know an update that is not confirmed yet. One reader sees it there; a later reader asks further down and does not.

**Cost.** An update visits the servers one after another, so its time grows with $t$. But the work is shared: the head handles updates, the tail reads. In the paper’s model (1 ms for a message, 50 ms for an update at the head, 20 ms at each other server, 5 ms for a read) an update takes
$$52+21\,(t-1)\ \text{ms},$$
and 74 ms with a primary that copies to all backups at once.`,
      caption: String.raw`**The chain at work:** each column is the history of one server. S2 has crashed at time 4. The master has closed the gap. Move on slowly: the purple updates are sent again and arrive at S3. Now switch that off and look at S3 near the end: some updates never arrive. Switch it on again. Let *any server* answer reads: red dots are stale reads, and they come without any crash too (choose *nothing*). Then let a server in doubt ask the tail: they are gone. Now let the tail answer and choose *the head crashes*: near the end, update 3 is gone, since S1 died before it passed it on; no client was told that it was done. Last, choose the *false alarm*: with two tails even the original rule fails. **Latency and throughput:** add servers and watch the two bars. Move the share of updates to 0%, 10% and 100%: the chain is never below the primary, and far above it only in between.`,
      scope: String.raw`**Assumptions that carry it.** The master must not fail. In the authors’ prototype it is itself replicated, with Paxos. So chain replication does not avoid consensus. It moves it from every request to the rare changes of the chain. And a living server taken for dead breaks it, as the last case shows; real systems must stop the old tail first.

**The run** is ours: every message takes one unit, the head works 0.7 units on an update before it passes it on, a crash is noticed after two, a read takes no time. Closing a gap in the middle takes four messages: to the server after the gap, its report, to the server before it, and the updates. Counted from the moment when the crash is noticed, the paper gives 2 message delays for a new head, 2 for a new tail, up to 4 for updates after a middle crash, during which reads go on; and 5 when a primary dies. In its simulation, noticing takes 10 s, far longer than any of these. We searched 13,600 further runs with random delays: no fault under the assumptions with reads at the tail or CRAQ’s question to it.

**The cost** is a model, not a measurement. The curves are upper limits from the busiest server; the dots are our simulation with 25 clients. 94 ms for three servers is printed in the paper; 74 ms we computed. The dashed curve shows what reads at any server would bring if stale answers were accepted. It lies above the chain only when updates are rare: below about 10% for three servers. In the paper’s own simulation the chain overtakes at “more than 15%”.

**CRAQ** lets every server answer. A server that holds an update not yet known to be confirmed asks the tail for the confirmed version. If the tail cannot be reached, such a read must wait.`,
      viz: chainViz,
    },
  ],
};
