// Deep Learning, chapter 8, part d: lessons 8.9–8.11 (group-equivariant convolutions, message passing, the Weisfeiler–Lehman bound).
import { groupViz, messageViz, refineViz } from './ch08d.viz.js';

const GDL = 'https://arxiv.org/pdf/2104.13478';

export default {
  collection: 'deep', chapter: 8,
  items: [
    {
      num: '8.9', kind: 'Concept', name: 'Group-equivariant convolutions',
      deps: ['deep-8.2'], see: ['rep-1.4', 'stat-2.15'], tags: ['symmetry', 'equivariance', 'convolution'],
      credit: 'Cohen & Welling, 2016',
      refs: ['Cohen & Welling 2016, Group equivariant convolutional networks', 'Bronstein, Bruna, Cohen & Veličković 2021, Geometric deep learning (passages)', 'Alpaydin & Kaynak, Optical recognition of handwritten digits (UCI data, CC BY 4.0)', 'Prince §10.1 (syllabus guide; not read for this page)'],
      links: { paper: 'https://arxiv.org/pdf/1602.07576', geometric: GDL, digits: 'https://archive.ics.uci.edu/dataset/80/optical+recognition+of+handwritten+digits' },
      statement: String.raw`Let $f$ be a picture on the square grid and $\psi$ a small kernel. Let $r=0,1,2,3$ count quarter turns to the left, and let $r^{-1}$ turn back. A **group layer** uses the kernel in all four turns and gives four maps, one for each **place** $r$:
$$\begin{aligned}&F(t,r)\\&=\sum_y f(y)\,\psi\bigl(r^{-1}(y-t)\bigr).\end{aligned}$$
Turn the picture by one quarter turn $u$. Then
$$F_\text{new}(t,r)=F\bigl(u^{-1}t,\;r-1\bigr),$$
with $r-1$ counted round the circle of four. So every map turns, **and** each place takes over the map of the place before it. A later layer adds up over positions and places, with kernels that turn and move along the places in the same way; it obeys the same law. An ordinary layer, with one kernel, obeys it only for special kernels.`,
      idea: String.raw`Turning the picture and the kernel together only turns the answer:
$$(uf)\star(u\psi)=u\,(f\star\psi).$$
Put $u^{-1}\psi$ in place of $\psi$:
$$(uf)\star\psi=u\,\bigl(f\star(u^{-1}\psi)\bigr).$$
So a turned picture gives, up to a turn, what the **turned-back kernel** gave on the upright one. An ordinary layer has not computed that map, and cannot find it among its old ones. It does not change without rule: it answers a question it never stored. The group layer has stored it, one place back: what place $r$ now shows stood at $r-1$.

The price is four maps per kernel; the gain is that a pattern learned in one position is known in all four. Put the largest value over all four places **and** all positions at the end, and the final answer does not change at all under a quarter turn.

A kernel that looks the same from all four sides gives equal maps, and one map is then enough. But such a $3\times3$ kernel has only 3 free numbers instead of 9.`,
      caption: String.raw`**One layer:** the picture sits in the middle, its four maps around it. Turn it, and compare the second dial with the third. Switch off the handing on, then the turn of the maps: red squares show each wrong value. Switch both on again, and the whole dial has turned like one sheet. Then take the ordinary layer: one map, and no turn of it fits. Of the three ready kernels only “same from all sides” saves it. **Several layers:** the law must survive every step. Move the size from 9 to 10: with this pooling the window no longer ends at the edge, and the symmetry goes. Go back to 9 and stop the second kernels from moving along the places. **Trained networks:** turn a digit. The blue curve repeats every 90°, but between those angles it falls too. The bars show how each network divides 100% among the ten digits (softmax). Such a share is no chance of being right: the ordinary network gives over 99% to wrong answers too. Then choose training with every angle.`,
      scope: String.raw`Exact for quarter turns of a square grid, with the same treatment of all four edges. Pooling and steps must fit: (size − window) must be divisible by the step in every layer. Our green and red table tests this with whole numbers, so “equal” means equal. For 45° nothing is promised: the grid does not map onto itself.

The networks were trained here on 3,823 small digits: 14,378 free numbers in the ordinary one, 14,106 in the other, 20 passes. Seven runs each; the page shows the run with the lowest training loss, not the best test result. The two trained on upright digits are not typical there: the four-turn network shown is slightly ahead (97.6 against 97.3%), while by the medians it is about one point behind. Medians of the seven runs, upright, at 45° and at 90°: 98.2, 26.4 and 10.0% right for the ordinary network, 97.3, 24.8 and 97.3% for the other. After training with every angle: 88.3, 90.9 and 89.7% against 95.3, 95.7 and 95.3%. Runs differ; one four-turn run reached only 88.4% on upright digits. In real pictures direction can be information: a 6 turned by a half turn is a 9, and an answer that never changes cannot say so.

Cohen and Welling reported 2.28% errors on turned digits, against 5.03% for their ordinary network and 3.98% for the best result before. Other groups, such as mirror images or turns of a sphere, are not shown here.`,
      viz: groupViz,
    },
    {
      num: '8.10', kind: 'Model', name: 'Graph neural networks and message passing',
      deps: ['deep-8.2'], see: ['stoch-4.11', 'graph-1.1.1b'], tags: ['graphs', 'equivariance', 'message passing'],
      credit: 'Named and put into one frame by Gilmer et al., 2017, with at least eight earlier models',
      refs: ['Gilmer, Schoenholz, Riley, Vinyals & Dahl 2017, Neural message passing for quantum chemistry (section 2)', 'Kipf & Welling 2017, Semi-supervised classification with graph convolutional networks (section 2)', 'Zaheer et al. 2017, Deep sets (Lemma 3)', 'Bronstein, Bruna, Cohen & Veličković 2021, Geometric deep learning (passages)', 'Prince §13.4 (syllabus guide; not read for this page)'],
      links: { frame: 'https://arxiv.org/pdf/1704.01212', gcn: 'https://arxiv.org/pdf/1609.02907', sets: 'https://arxiv.org/pdf/1703.06114', geometric: GDL },
      statement: String.raw`Each node $v$ of a graph holds a vector $h_v$. In one **round** it collects what its neighbours $N(v)$ send, then renews its own vector:
$$\begin{aligned}m_v&=\sum_{w\in N(v)}M(h_v,h_w),\\h_v'&=U(h_v,m_v).\end{aligned}$$
$M$ and $U$ are learned functions, the same at every node. An answer for the whole graph comes from a readout that ignores the order of the nodes, for example a sum.

Write the vectors as rows of a table $H$ and the links as a matrix $A$, and call the network $F$. If $P$ puts the nodes in another order, then
$$F(PH,\;PAP^{T})=P\,F(H,A):$$
the outputs change places exactly as the nodes do. After $T$ rounds a node depends only on nodes at most $T$ steps away.`,
      idea: String.raw`A picture has a grid, so a kernel can treat “left” and “right” differently. A graph has no such directions: a node has neighbours, in no order. The collection step may therefore use only what does not depend on order: a sum, a mean, a largest value.

In the simplest form $H'=\sigma(HW_1+AHW_2)$, with $\sigma$ applied to each number. Reordering cancels in the middle:
$$PAP^{T}\,PH=PAH,$$
because $P^{T}P$ changes nothing. The two $W$ act on columns, $P$ on rows, so they do not meet. The same holds round after round.

If there are no links at all, the linear layers with this symmetry are $\lambda I+\gamma\,\mathbf 1\mathbf 1^{T}$: two free numbers, however many nodes there are. That is the counterpart of the sliding kernel in 8.2: symmetry is what allows weights to be shared.

Many rounds have a price. Averaging again and again over neighbours makes connected nodes alike.`,
      caption: String.raw`**News travels:** start with 0 rounds and add one at a time. The green rings spread by at most one step per round (with *largest* the news can stop early); every other node keeps exactly the same number. The first line shows one node’s sum: do it by hand. **Another order:** the same graph, stored in two orders. Rows change places, and the end column changes with them. Now use the new order for the links only: the rule fails, as it should. Go back to “links and numbers”, then collect by “first in the list”. **Too many rounds:** raise the rounds and follow the lines until they almost meet. Then take the star, let nodes stop counting themselves, and the numbers swing for ever. Tap two nodes to join or part them.`,
      scope: String.raw`Our network is as small as possible: one number per node and fixed weights,
$$h_v'=\tanh(0.6\,h_v+0.5\,m_v).$$
Real ones use long vectors and learned weights. Gilmer and colleagues wrote the message step as a sum; mean and largest value came as later variants. Edges may carry data too. Equality is tested up to $10^{-9}$, because a computer that adds in another order may differ in the last digit.

Equivariance makes no network good by itself, and “first in the list” would pass if the lists were carried along unchanged. Positions in the drawing are not given to the nodes.

The averaging in the last mode has no weights and no $\tanh$; it is a model of what stacking such layers can do, not a trained network. The spread is a root mean square in which a node counts in proportion to the length of its list. For it, $\lambda^k$ after $k$ rounds is a proven ceiling; $\lambda$ is the second largest eigenvalue, in size, of the averaging. A network with a different scaling, such as that of Kipf and Welling, tends to another limit.`,
      viz: messageViz,
    },
    {
      num: '8.11', kind: 'Theorem', name: 'Message passing is bounded by the Weisfeiler–Lehman test',
      deps: ['deep-8.10'], see: ['graph-1.1.1b', 'cplx-1.9', 'toc-4.6'], tags: ['graphs', 'expressive power', 'isomorphism'],
      credit: 'Xu, Hu, Leskovec & Jegelka and Morris et al., both 2018; colour refinement in Weisfeiler & Leman, 1968',
      refs: ['Xu, Hu, Leskovec & Jegelka 2019, How powerful are graph neural networks? (pp. 3–6)', 'Morris et al. 2019, Weisfeiler and Leman go neural (pp. 2–4)', 'Weisfeiler & Leman 1968, in the translation by G. Ryabov', 'Cai, Fürer & Immerman 1992, An optimal lower bound on the number of variables (pp. 1–3)', 'Sato, Yamada & Kashima 2021, Random features strengthen graph neural networks', 'Prince §13 (syllabus guide; not read for this page)'],
      links: { gin: 'https://arxiv.org/pdf/1810.00826', neural: 'https://arxiv.org/pdf/1810.02244', original: 'https://www.iti.zcu.cz/wl2018/pdf/wl_paper_translation.pdf', limits: 'https://people.cs.umass.edu/~immerman/pub/opt.pdf', random: 'https://arxiv.org/pdf/2002.03155' },
      statement: String.raw`**Colour refinement** (the simplest Weisfeiler–Lehman test): all nodes start with one colour, or with their label. In each round a node’s new colour is the pair
$$\bigl(c_v,\;\{\!\{\,c_w: w\in N(v)\,\}\!\}\bigr)$$
of its own colour and the collection of its neighbours’ colours, repeats included. If two graphs ever show different colour counts, they are not the same graph. Equal counts decide nothing.

**Theorem.** Let the start vectors depend only on the start colours, and let the readout ignore the order of the nodes. If refinement gives two graphs equal counts after $T$ rounds, then a message-passing network with $T$ rounds gives them **equal outputs, whatever its weights**.

The bound is reached if each step keeps different inputs apart: the renewal, the collection and the readout.`,
      idea: String.raw`Go round by round. Claim: nodes of equal colour hold equal vectors. At the start this is assumed. If it holds after some round, take two nodes that have the same new colour. Then their old colours agree, and so do their neighbours’ colours with repeats. So their old vectors agree, and so do the collected vectors. The network applies the same function to the same input: the new vectors agree. At the end, equal counts give equal sums. No weight was mentioned.

In a graph where every node has the same number of neighbours, one colour stays for ever. So the six-ring and two triangles cannot be told apart, although one has no triangle and the other has two.

Sum, mean and largest value are not equally strong. From equal starts, a mean of equal numbers is that number again: mean and largest value learn only which nodes have no neighbour at all.`,
      caption: String.raw`**Refine the colours:** the six-ring and two triangles keep one colour in every round. Mark one node in each, and take 2 rounds: now the marks have spread differently. Take the marks off. Choose the two trees: one round is not enough, the second tells them apart. “One graph drawn twice” gives equal counts too. **A network with any weights:** take the six-ring and two triangles again. Nodes of one colour have equal rows. Draw new weights as often as you like: the distance stays 0. Give the nodes numbers instead, and it moves; but then the left graph also differs from itself. Go back to the same number for all, and for six-ring and octahedron try the sum, then the mean. **All small graphs:** each tile is one graph. Lower the rounds, then raise them; four pairs of six-node graphs stay mixed. Step through them with the button, build one in the first mode, or go to seven nodes.`,
      scope: String.raw`An upper bound, and only for start vectors fixed by colours. Node numbers, random numbers or coordinates break the assumption; the outputs then depend on the list or the draw. Sato and colleagues use random numbers on purpose, so that a node can recognise itself and detect a triangle. Marking a node is the exact version of that idea: the graphs differ if **no** choice on the right matches the marked node on the left. More power does not mean better predictions on real data.

Counted here: with up to five nodes every graph is recognised. The 156 graphs with six nodes fall into 152 groups, the 1,044 with seven into 1,022. Cai, Fürer and Immerman quote that the method works for almost all random graphs, and prove that its stronger relatives, which colour groups of $k$ nodes, fail for some graphs at every fixed $k$. Networks are run with 8 numbers per node and normal random weights; distances under $10^{-9}$ are rounding and count as 0. We did not read the proofs in the two appendices of 2018; the argument above is written out for this page.

Weisfeiler and Leman open with colours of nodes, as a known kind of method; their own step colours **pairs** of nodes. “Leman” is the spelling of the translation.`,
      viz: refineViz,
    },
  ],
};
