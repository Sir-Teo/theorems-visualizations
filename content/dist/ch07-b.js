// Distributed Computing, chapter 7, part b: 7.5, 7.6 and 7.10. Views in ch07b.viz.js, models in ch07b.model.shared.js.
import { logViz, parliamentViz, paxosViz } from './ch07b.viz.js';

const PMS = 'https://lamport.azurewebsites.net/pubs/paxos-simple.pdf', PTP = 'https://lamport.azurewebsites.net/pubs/lamport-paxos.pdf', LAMW = 'https://lamport.azurewebsites.net/pubs/pubs.html', FPX = 'https://arxiv.org/pdf/1608.06696', LIVE = 'https://www.cs.utexas.edu/users/lorenzo/corsi/cs380d/papers/paper2-1.pdf', VIVE = 'https://arxiv.org/pdf/1309.5671';
const GUIDE = '(syllabus guide; not read for this page)';

export default {
  collection: 'dist', chapter: 7,
  items: [
    {
      num: '7.5', kind: 'Algorithm', name: 'Paxos',
      deps: ['dist-7.4', 'dist-5.11'], see: ['dist-5.12', 'dist-5.7', 'dist-6.8'], tags: ['consensus', 'quorums', 'model checking'], credit: 'Leslie Lamport, 1998 (submitted in 1990); told in plain words in 2001',
      refs: [`Attiya–Welch ch. 17 ${GUIDE}`, 'Lamport 2001, Paxos Made Simple, §2', 'Howard, Malkhi & Spiegelman 2016, Flexible Paxos (abstract, §§1, 9 and parts between)', 'Chandra, Griesemer & Redstone 2007, Paxos Made Live, §5.1', 'Lamport, My Writings, note on Paxos Made Simple'],
      links: { 'Paxos Made Simple': PMS, 'Flexible Paxos': FPX, 'Paxos Made Live': LIVE, 'Lamport’s notes': LAMW },
      statement: String.raw`**Acceptors** choose one value among those that **proposers** send. Attempts, called ballots, carry numbers, and no number is used twice.

**Phase 1.** The proposer of ballot $n$ sends *prepare $n$*. An acceptor that has answered no larger number, and not $n$ itself, **promises** to accept nothing below $n$. It also reports the vote with the highest number it has cast, if any.
**Phase 2.** With promises from a majority, the proposer sends *accept $(n,v)$*. If votes were reported, $v$ must be the value of the one with the **highest number**; otherwise it is free. An acceptor votes for $(n,v)$ unless it has answered a prepare with a larger number.

A value is **chosen** when a majority has voted for one and the same proposal $(n,v)$.

**Theorem (safety).** Messages may be lost, late, repeated or overtaken, but not altered. Acceptors may stop and restart, but keep their notes: the highest promise and the last vote. Then at most one value is ever chosen, and somebody proposed it.

Nothing is said about *when*. Paxos does not promise that a value will be chosen.`,
      idea: String.raw`Suppose $(m,v)$ is chosen, by a majority $C$. Take a later ballot $n>m$. Its proposer has heard from a majority $S$, and two majorities share an acceptor. That one had voted in ballot $m$ *before* it answered $n$, for afterwards its promise would have forbidden the vote. So some vote is reported, and the highest reported number is at least $m$. If all ballots from $m$ to $n-1$ carry $v$, then that vote is for $v$, and so ballot $n$ carries $v$ too. This is an induction on the number, not on time.

**Why the promise?** A report describes the past. The promise keeps it true while the accept request is on its way. Lamport’s words: the proposer “controls” the future instead of predicting it.

**Only two kinds of quorum must meet.** The proof uses a set $S$ of phase 1 and a set $C$ of phase 2. Two quorums of the same phase may miss each other. So sizes with
$$Q_1+Q_2>\text{number of acceptors}$$
are enough. Howard, Malkhi and Spiegelman stated this in 2016; they note that Sougoumarane saw it independently.

**Chosen is a fact, not a message.** It can be true while nobody knows it yet. A later ballot finds out by proposing the same value again.`,
      caption: String.raw`**You are the network.** Each card is a message; ballot 1 is under way. Tap a gold card, or use *next card* and *deliver it*; a card you leave lying is lost or late. Let ballot 1 choose a, then try to have b chosen in ballot 2 or 3. Then break a rule and press *next step of the shortest failure* until two values are chosen. With *notes lost at a restart* it takes 11 steps: A3 forgets its vote, and ballot 2 hears of nothing. **Try everything:** set *rule broken* to *none: Paxos*. The computer now delivers the cards in every possible way, for every pair of quorum sizes. The purple line is $Q_1+Q_2>$ acceptors. Tap other squares, and choose 4 acceptors, then $Q_1=3$, $Q_2=2$: safe, although two sets of two may miss each other. Back with 3 acceptors, $Q_1=Q_2=2$ and *lowest report wins*: 3 ballots are needed to see it fail; with 2 it looks safe. **A duel:** P1 and P2 are too impatient, and no value is ever chosen. Raise the patience to 4: it ends by itself. Now let the network hold accepts back: the duel is endless at any patience, until P1 alone may start ballots.`,
      scope: String.raw`**What the search proves.** Every state of these small tables, no more: 3,776 states for 3 acceptors and 2 ballots, 173,824 for 3 ballots, with two values. The theorem covers all sizes; the search tests our reading of it. Each acceptor answers a given prepare once, and with *notes lost* there is one restart. States that differ only by the names of acceptors or values are searched once and counted with all their copies.

**A restart with an empty disk is not a crash** in the sense of the theorem. Google’s engineers met it as disk corruption. Their rebuilt server takes no part in votes until it has seen a complete later instance.

**The duel** takes the majority as one place, uses equal delays of 1 unless the network holds a message, and stops at the first chosen value. *Patience* is the time after which a proposer without success starts a higher ballot. “For ever” is decided exactly: the same situation returned. With other numbers or random delays the duel often ends sooner. That some schedule prevents a decision is no accident: FLP (5.7). Time-outs or random choices can restore progress, as in 5.12.

**A famous paper with a trap.** Lamport reports that one sentence of “Paxos Made Simple” can be read so that the algorithm is wrong, as Michael Deardeuff of Amazon told him in 2015. He does not say which, and advises programmers to work from “The Part-Time Parliament” (7.10).`,
      viz: paxosViz,
    },
    {
      num: '7.6', kind: 'Algorithm', name: 'Multi-Paxos and replicated logs',
      deps: ['dist-7.5', 'dist-7.2'], see: ['dist-3.3', 'dist-6.8'], tags: ['replicated log', 'leader', 'state machine'], credit: 'Leslie Lamport, 1998 and 2001',
      refs: [`Attiya–Welch ch. 17 ${GUIDE}`, 'Lamport 2001, Paxos Made Simple, §3', 'Lamport 1998, The Part-Time Parliament, §3.1', 'Chandra, Griesemer & Redstone 2007, Paxos Made Live, §§1, 5'],
      links: { 'Paxos Made Simple': PMS, 'The Part-Time Parliament': PTP, 'Paxos Made Live': LIVE },
      statement: String.raw`Replicas that carry out the same commands in the same order stay equal (7.1). **Multi-Paxos** keeps a log of numbered slots and runs one instance of Paxos (7.5) for each slot. The value chosen in slot $i$ is the $i$-th command.

(a) A new **leader** takes a ballot number larger than any it has seen and runs phase 1 *once*, with this number for all slots it does not know to be chosen. One short message does it, though these slots are infinitely many.
(b) In a slot for which votes are reported, it must propose the reported value with the highest number.
(c) In an empty slot below a used one it may propose a **no-op**, a command that changes nothing.
(d) Every later command needs phase 2 only.

With $n$ servers, a leader that lasts for $m$ commands exchanges
$$\frac{2(n-1)(m+1)}{m}$$
messages per command with the others, instead of $4(n-1)$. Commands may be chosen out of order, but they are carried out in the order of the slots. At most one command is chosen per slot, even if two servers believe that they lead.`,
      idea: String.raw`**Why phase 1 can be done ahead.** The value enters Paxos only in phase 2. The promises do not depend on it, so a leader can collect them before any client has asked for anything.

**One vote may be the tip of a chosen command.** The new leader hears from a majority only. If one of them reports a vote, others out of reach may have voted too, and the command may be chosen. The leader cannot tell; so it proposes that command again. If nobody in a majority reports a vote, no majority can have voted, and none ever will under the old number: those servers have promised.

**What the no-op does.** It does not make anything safe. It closes the hole, so that later commands need not wait. A new client command in the hole would be just as safe, but it would stand before commands that were chosen earlier. That is why Lamport fills the hole at once. If a leader may work on $\alpha$ slots at a time, a hole can have up to $\alpha-1$ slots.

**What the leader does.** It is there for speed and progress, not for safety. Safety rests on the quorums and the numbers in every single slot.`,
      caption: String.raw`**The new leader:** S1 has crashed, S5 is out of reach, and S2 leads with the promises of S3 and S4. Reports came for slots 135 and 140 only. Fill slots 136 and 137 with a no-op and see how far the log can run. Now put a no-op into slot 135. Nothing happens, until you switch on the vote that S5 hides: slot 135 has two commands. Put the reported vote back. **A stable leader:** time runs to the right, and each leader starts with phase 1. Move *commands per leader* from 9 to 1: the two staircases become one, and nothing is saved. More servers cost messages, not delays. **Break it:** each small square is a complete random run with loss, delay and changes of leader. Break one rule after the other and tap a red square. *Gaps not filled* does no harm to safety. *Own numbers forgotten* seems harmless too, in batch 1. Go to batch 26 and press the button.`,
      scope: String.raw`**The first view** follows Lamport’s example, in which the new leader knows commands 1–134, 138 and 139. The five servers, the hidden votes and the letters are ours. The strip for S1 assumes that it had heard of all votes.

**The count** leaves out the leader’s own votes, the message that tells the others the outcome, and repetition of lost messages. In the drawing every message takes one delay and commands are always waiting; $\alpha$ requests that leave together are drawn side by side. In a real system the clients, the disks and the load decide.

**The random runs** have three servers, six slots and at most 260 events; our program chooses the events at random. Only “none” against “some” means anything, not the share. No run failed with all rules kept, and the text of the theorem, not the runs, is the reason. A leader that forgets which numbers it has tried broke safety in 3 of 60,000 runs. So a rule can be broken for a long time before a test shows it. Lamport asks each proposer to keep its highest number in stable storage.

**Reads.** A leader that answers from its own copy may be out of date if a newer leader exists. Either the read goes through the log, or the leader holds a lease, which needs a bound on the drift of clocks.

**From page to product.** Google’s engineers write that Paxos fits on a page of pseudo-code, while their complete program had several thousand lines of C++.`,
      viz: logViz,
    },
    {
      num: '7.10', kind: 'Paper', name: 'The Part-Time Parliament',
      paper: { authors: 'Leslie Lamport', year: 1998, title: 'The Part-Time Parliament', venue: 'ACM Transactions on Computer Systems 16 (2): 133–169', doi: '10.1145/279227.279229' },
      introduces: ['dist-7.5', 'dist-7.6'], deps: ['dist-7.1', 'dist-7.4', 'dist-5.7'], see: ['dist-5.12'], tags: ['history', 'quorums', 'invariants'], credit: 'Leslie Lamport, 1998 (submitted in 1990)',
      refs: ['Lamport 1998, §§1–3.1 whole, §§3.2–4 in part, and the editor’s notes; the proof in the appendix was not read', 'Lamport, My Writings, note on this paper', 'van Renesse, Schiper & Schneider, Vive la Différence (abstract and introduction)', 'Oki & Liskov 1988, Viewstamped Replication (not read; known from the editor’s note and from the paper above)'],
      links: { 'the paper': PTP, 'Lamport’s notes': LAMW, 'Paxos, Viewstamped Replication and Zab': VIVE },
      statement: String.raw`The paper tells of an invented Greek island whose part-time legislators must keep equal ledgers. Its mathematics speaks of a finished **set of ballots**. A ballot has a number, a decree, a **quorum** of priests, and the voters among them. It is **successful** if its whole quorum voted. Three conditions:

(B1) No two ballots have the same number.
(B2) Any two quorums have a priest in common.
(B3) If a priest of a ballot’s quorum voted in an earlier ballot, the decree equals that of the **latest** of those earlier ballots.

“Earlier” means a smaller number, not an earlier time.

**Theorem 1.** If B1, B2 and B3 hold, any two successful ballots have the same decree.

**Theorem 2.** Let $b$ be larger than every number used, and let $Q$ be a set of priests that meets every quorum used. Then there is a decree with which the ballot $b$, quorum $Q$, all of $Q$ voting, can be added without breaking B1 to B3.

The protocol follows: ask a majority for their latest votes and hold them to it; this is prepare and promise of 7.5. Sections 3 and after pass many decrees with one president, as in 7.6.`,
      idea: String.raw`**Proof of Theorem 1.** Let ballot 5 be successful, and suppose that some later ballot has another decree. Take the *first* such ballot, $c$. Its quorum meets that of 5 in a priest, who voted in 5. So its latest earlier vote is in 5 or in a ballot after 5 and before $c$. All those carry the decree of 5, because $c$ was the first that differs. By B3 so does $c$: a contradiction.

**Why it reads so well.** No message, no crash and no clock appears. Whatever the network does, it only decides which ballots arise. The protocol has the single task of keeping B1 to B3 true.

**Progress is counted in minutes.** In the Chamber a messenger needs at most 4 minutes and a priest acts within 7. An answer takes at most
$$2(7+4)=22\text{ minutes.}$$
With one president and a majority behind locked doors a decree passes within
$$22+22+55=99\text{ minutes:}$$
22 until the next ballot starts, 22 to hear of a larger number, 55 for the six steps. Two presidents can only cause delay. Choosing one needs clocks, since FLP (5.7) forbids progress without time or chance.`,
      caption: String.raw`**A set of ballots:** the manuscript of the paper. Framed priests voted, and only ballot 27 is successful. Choose ballot 29, cell Γ, and press *change this cell* once; do the same for Δ (or tap the letters). Now its whole quorum has voted, and both successful ballots say β. Change the decree of 29 to α: B3 fails, and two decrees have passed. Then press *B3 broken, no harm*: the conditions are enough, but not necessary. **All small sets:** three priests, three ballots, two decrees, every possible set. Area shows number, red shows contradiction. Compare the four kinds and leaf through examples. Not one red set has both B2 and B3. **The six steps:** one ballot in the slowest case, with its limit. Make the priests faster, then choose *random*. The bar under it adds up to the paper’s 99 minutes when a priest takes 7 and a messenger 4. Switch the *names* to those used today.`,
      scope: String.raw`**The story is a joke with a purpose.** No history here is real, and a footnote of the paper asks not to confuse its Paxos with the Ionian island. The notes signed Keith Marzullo belong partly to the joke, but the references in them are real.

**The paper’s own history**, as Lamport tells it, one party’s later memory: it was submitted in 1990; the referees found it mildly interesting and wanted the Paxos story removed; it appeared in 1998, after colleagues had built systems on the algorithm.

**Credit.** Marzullo’s note says that the view management of Oki and Liskov (1988) *seems to be equivalent* and that Lamport was apparently unaware of it. Van Renesse, Schiper and Schneider compare Paxos, Viewstamped Replication and Zab and find important differences behind the likeness. We take no side.

**The small sets.** 140,608 is $52^3$: a ballot has two decrees and 26 ways to pick a quorum and voters in it. With other sizes the shares change. That red never meets “both hold” is the theorem. In the editor B1 is fixed, and an empty row counts as a ballot not held.

**The clock.** The limits 7 and 4 are the paper’s. In our random cases every action and message takes a time drawn evenly between 0 and its limit, five priests are present, and the president goes on with the first two answers and their own vote. The 99 minutes also assume that nobody enters or leaves.`,
      viz: parliamentViz,
    },
  ],
};
