// Ethics, chapter 1, part d: 1.12 and 1.13. Views in ch01d.viz.js, models in ch01d.model.shared.js. No data are shipped: all numbers come from invented models.
import { evolvedViz, equilibriumViz } from './ch01d.viz.js';

const SEP = 'https://plato.stanford.edu/entries/', NOT_READ = 'not read; known from the SEP entry';

export default {
  collection: 'ethics', chapter: 1,
  items: [
    {
      num: '1.12', kind: 'Concept', name: 'Did evolution write our morals? (contested)',
      deps: ['ethics-1.10', 'popgen-11.3', 'popgen-11.9'], see: ['phil-1.5'], tags: ['evolution', 'moral realism', 'debunking'],
      credit: 'Sharon Street, 2006 (the dilemma); Richard Joyce, 2006 (a related argument)',
      refs: ['SEP “Morality and Evolutionary Biology” (William FitzPatrick), section 4', 'Street 2006, “A Darwinian Dilemma for Realist Theories of Value”, Philosophical Studies 127, 109–166 (read in part: pp. 121–134 and 152–155)', `Joyce 2006; Copp 2008; Wielenberg 2010; Enoch 2011; FitzPatrick 2014 (${NOT_READ})`, 'SEP “Mencius” and “Xunzi” (the passages on human nature)'],
      links: { 'SEP: morality and evolutionary biology': `${SEP}morality-biology/`, 'Street 2006': 'https://sites.pitt.edu/~mthompso/readings/street.pdf', 'SEP: Mencius': `${SEP}mencius/`, 'SEP: Xunzi': `${SEP}xunzi/` },
      statement: String.raw`A belief can spread because it is **true**, or because holding it **pays**. If holders have fitness $a$ and the others $b$, the share $p$ of holders changes from one generation to the next by
$$p'=\frac{p\,a}{p\,a+(1-p)\,b}.$$
Truth leaves a mark only if it enters $a$ or $b$.
**Street’s dilemma** (2006) is put to moral *realists*, who say that some evaluative truths hold whatever our attitudes are. Suppose that selection has greatly shaped our value judgements. Then either
(a) it did so with no relation to those truths, and only luck could have made our judgements fit them; or
(b) it favoured those who grasped them, which Street calls the weaker scientific account.
By Bayes’ rule, a belief $B$ that is as likely if the claim $T$ is true as if it is false is no evidence for $T$:
$$P(B\mid T)=P(B\mid\text{not }T)$$
$$\Longrightarrow\; P(T\mid B)=P(T),$$
if nothing else is known. It is not thereby shown false.`,
      idea: String.raw`Seeing a cliff pays *because* the cliff is there. A feeling that one owes help to a brother may pay through the help alone. By Hamilton’s rule such help spreads when $rB>C$: relatedness $r$, benefit $B$ to the one helped, cost $C$ to the helper. Returned favours pay when the same partners meet often enough. Neither account mentions a duty.
Street’s conclusion is not that nothing matters. It is that value depends on our valuing: **antirealism**. Richard Joyce draws a more sceptical lesson: we should claim no moral knowledge. Realists answer in several ways. A *third factor* may tie what pays to what is good (Enoch, Wielenberg). Moral truth may itself concern what societies need (Copp). Or much of our moral thought may come from reflection that selection did not steer (FitzPatrick).
That feelings come with our nature was once a reason for trust, and also for distrust. For **Mencius** (China, 4th century BCE) everybody has “sprouts” of virtue, such as alarm for a child about to fall into a well. The book **Xunzi** (3rd century BCE) replies that inborn nature leads to strife, and that “what is good is artifice”.`,
      caption: String.raw`**Grow a belief:** start with the cliff. After 100 generations 99.7% hold the belief where it is true and 0.1% where it is false. Set the loss from a needless detour to 0: now nothing removes the false belief. Then choose “help kin”: the two villages stay alike, 10.7% after 100 generations and 94.3% after 300. For cousins the belief dies out, until the benefit is above 8. Leave it above 8, raise “what truth itself pays” to 0.50, and the villages part: that is Street’s second horn. Put it back to 0 and try “return favours”: the readout names the share of holders needed; start below it and above it.
**What does it prove?** Both shares are equal, and your credence stays at 50%. Set the second share to 5% and it rises to 95.0%. The button copies the shares from your villages, kept between 0.1% and 99.9%. Then add a reply and change how far you trust it. A check by reflection that is right half the time does nothing.
**Walk the dilemma:** answer the questions, by the buttons or by pressing the boxes. Look for the answer whose open question you would rather live with. For every answer except “no” to question 1, the last button puts that position into the model.`,
      scope: String.raw`**The model is ours, and it leaves out the point in dispute.** That the truth of a duty enters no payoff is an assumption, not a finding; the slider lets you drop it. The belief is passed on like a gene, whole populations are infinite, and $r$ is applied to a *belief in duty*. Kin selection as such concerns helping. The step from help to moral judgement is Street’s hypothesis, and the paper itself calls such accounts speculations.
**Numbers.** Holders start at 1%. Fitness is $1+s\,(rB-C)$ with $C=1$; the strength $s=0.05$ is our choice and sets the pace: with 0.01, only 1.6% hold the belief after 100 generations. For favours, holders help first and go on only with those who help back; the others never give.
**No evidence** needs both conditions: equal likelihoods, and nothing else known. FitzPatrick denies the second. A third factor counted as a chance, and reflection as a check with a known success rate, are our simplifications; the authors do not use them. For Copp the page uses the same step as for a third factor.
**Not claimed:** that genes fix morals, or that morals are false. SEP’s entry is by FitzPatrick, a party to the debate. Mencius and Xunzi did not discuss evolution; the comparison is ours, and some doubt that Xunzi wrote the chapter quoted.`,
      viz: evolvedViz,
    },
    {
      num: '1.13', kind: 'Method', name: 'Reflective equilibrium',
      deps: ['ethics-1.2', 'phil-1.5'], see: ['ethics-1.5', 'ethics-1.12'], tags: ['method', 'coherence', 'principles and cases'],
      credit: 'John Rawls, 1971 (the name, and its use for justice); Norman Daniels (the wide form)',
      refs: ['SEP “Reflective Equilibrium” (Carl Knight), sections 1–3', 'Beisbart, Betz & Brun 2021, “Making Reflective Equilibrium Precise: A Formal Model”, Ergo 8 (read in part: abstract, model, limitations)', 'Street 2006, pp. 122–125 and 152–155', 'SEP “Mencius” (extending judgements from case to case)', `Rawls 1971; Brandt 1979; Hare 1981; DePaul 1993; Daniels 1996; Elgin 1996; Scanlon 2003; Singer 2005 (${NOT_READ})`],
      links: { 'SEP: reflective equilibrium': `${SEP}reflective-equilibrium/`, 'a formal model (Ergo, open access)': 'https://journals.publishing.umich.edu/ergo/article/id/1152/', 'Street 2006': 'https://sites.pitt.edu/~mthompso/readings/street.pdf', 'SEP: Mencius': `${SEP}mencius/` },
      statement: String.raw`Go back and forth between your **considered judgements** about cases and the **principles** that should account for them. Change either side, until they fit. That state is a *reflective equilibrium*.
In our small model a judgement $J(c)$ is “may” or “no” for each of eight cases $c$. A set of principles allows a case if every principle held in it lets the case pass; call its answer $T(c)$. The distance is
$$d(J,T)=\#\{c: J(c)\ne T(c)\},$$
and there is a fit when $d=0$ and at least one principle is held.
**Narrow** equilibrium only tidies the first judgements. In the **wide** form, which Rawls and Daniels favour, you also weigh rival principles, the arguments for them and background theories, and every judgement may be revised. Fit does not single out one end: one person may have several that are equally near, and two people may end apart.`,
      idea: String.raw`No side is the judge of the other. A principle that condemns something you are sure of may be wrong; a judgement that no principle you can accept will support may be a prejudice. Rawls calls even convictions “provisional fixed points”. Writers differ on how much weight *first* judgements keep: Elgin gives them some, DePaul’s radical version none.
The move is older than the name. In the **Mencius** (China, 4th century BCE) a ruler spares an ox out of pity and ignores the suffering of the people. The ruler is asked to extend the first response to the second case. (The comparison with Rawls is ours.)
**Objections.** Brandt, Hare and Singer: judgements that begin as prejudice stay prejudice when they are made consistent. Singer adds that the wide method is “close to vacuous”, since it takes in every criticism. **Replies.** Evidence of bias can itself enter as background theory. And, says Scanlon, the method is not empty: it rules out any class of judgements declared safe, or left out, in advance. Its defenders claim that it can justify a belief, not that it guarantees truth. For Street (1.12) value itself depends on what would survive it.`,
      caption: String.raw`**Make them fit:** two red lines show the start. You allow the lie that saves a life and you allow leaving things be; two principles forbid them. You may switch the two judgements, or amend: give “more good” the words “or do nothing” and “keep word” the words “unless it saves a life”. Both marks go, and no judgement was given up. Then press “Another first list”: here pushing is allowed and taking an organ is not. No set of principles in this model fits that. Decide what to give up. The plot counts, for all 26 sets, how many judgements each contradicts.
**Two people:** each step of a slider changes one judgement. Each person goes to the nearest list that principles can support. Compare the two ends, then settle ties the other way: the average agreement falls sharply. Let each weigh the other’s judgements, up to equal weight.
**Look wider:** the first state has no red mark, and it is built on contempt for outsiders. Accept “I would refuse this rule if I were the outsider”: a mark appears. Now you must choose. Then accept that the difference was taught, and choose “to everyone”.`,
      scope: String.raw`**An empty red list is no proof.** The page never calls an end state solved.
**The cases** are invented short forms. Divert: turn a tram so that one dies and not five. Push: use a person’s body to stop it. Organ: take one from a patient without consent to save five, against a doctor’s word. Friend: use a friend for your own ends. In five of the eight, acting does more good than not acting; “more good” is never satisfied by doing nothing until you amend it.
**The numbers depend on our eight cases, three principles and wordings.** With the three as they stand there are 7 possible verdict lists, with amendments 12. Of the 256 first lists, 7 need no change; on average 2.5 judgements must go, at most 5, and 140 lists have several ends equally near. With amendments: 12, 2.3, 5 and 144. Part of the agreement gained comes simply from so few lists being on offer.
**Left out:** how sure you are of each judgement, reasons, new principles, and the order of steps. All judgements count the same. Beisbart, Betz and Brun give a richer model of the *narrow* method, in which the best end need not be unique either. At equal weight both people minimise the same sum, so the agreement there is built in, except for ties.
**“Look wider”** shows two considerations out of many. Someone may refuse both and stay consistent.`,
      viz: equilibriumViz,
    },
  ],
};
