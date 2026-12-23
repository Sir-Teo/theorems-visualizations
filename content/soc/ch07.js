// SOC 7: Collective intelligence. Items 7.1–7.3; the rest is in ch07-b.js.
import { oxViz, diversityViz, influenceViz } from './ch07.viz.js';

export default {
  collection: 'soc', chapter: 7,
  title: 'Collective intelligence',
  summary: String.raw`Averages of many guesses can be remarkably accurate, as Galton’s cards from a cattle show suggest, because errors in opposite directions cancel. The diversity prediction theorem states this exactly, but it is an identity and promises nothing about any particular crowd. When people see each other’s guesses their diversity falls; whether the crowd’s answer then gets better, worse or stays the same depends on where it started and on who listens to whom. Prediction markets are another way to combine scattered information. The claim that diverse groups beat able ones is disputed.`,
  items: [
    {
      num: '7.1', kind: 'Phenomenon', name: 'Galton’s ox: vox populi',
      deps: ['polsci-5.4'], see: ['polsci-5.5', 'polsci-5.8', 'stat-1.3'], tags: ['wisdom of crowds', 'median', 'sampling error'], credit: 'Galton, 1907; data re-examined by Wallis, 2014',
      refs: ['E&K §22.3', 'Galton, Vox Populi, Nature 75, 1907, 450–451', 'Galton and Perry-Coste, The Ballot-Box, Nature 75, 1907, 509–510', 'Wallis, Revisiting Francis Galton’s Forecasting Competition, Statistical Science 29, 2014, 420–424'],
      links: { galton: 'https://galton.org/essays/1900-1911/galton-1907-vox-populi.pdf', letters: 'https://galton.org/essays/1900-1911/galton-1907-ballot-box.pdf', wallis: 'https://arxiv.org/pdf/1410.3989', data: 'https://warwick.ac.uk/fac/soc/economics/staff/kfwallis/publications' },
      statement: String.raw`At a cattle show in Plymouth, visitors paid sixpence to guess what a fat ox would weigh once slaughtered and dressed. Francis Galton borrowed the cards; 787 were legible. In the archive the ox weighs 1,197 lb, the **median** card says 1,208 lb (0.9% too high) and the **mean** is 1,196.7 lb. About 87% of the cards were further off than the median, although two thirds were within 5%.

If $n$ cards are drawn at random from a crowd with mean $\mu$ and standard deviation $\sigma$, their mean misses the truth $T$ typically (root mean square) by
$$\sqrt{(\mu-T)^2+\frac{\sigma^2}{n}}.$$
Here $\sigma=73.5$ lb. More people remove the second term, never the first.`,
      idea: String.raw`Errors that differ from person to person fall on both sides and cancel; the rest shrinks like $1/\sqrt n$. An error that everybody shares does not cancel, however large the crowd. Galton’s cards had almost no shared error in the mean, but 11 lb in the median, because the low guesses lay further out than the high ones.

How much of this was luck? Even if 787 such people shared no error at all, their mean would typically miss by 2.6 lb, and would come within 0.3 lb only about 9 times in 100. And one ox is one trial. If crowds of this kind typically shared an error of 50 lb, about 19% of the fairs would still end within 1% of the truth.`,
      caption: String.raw`**Add your card:** make an honest guess, then turn the cards over and see how many people beat you. Try a wild guess: the mean moves a little, the median hardly at all. **Smaller crowds:** draw groups from Galton’s cards. In very small groups median and mean are practically level; in large ones the median stops improving. With groups of 15 to 51 the medians leave a gap round the true weight. It is in the cards: only 8 of the 787 name a weight from 1,194 to 1,200 lb. **One ox, or many?** Give all people at a fair a common error and watch hits become misses. Then ask for several hits in a row, which one fair cannot supply.`,
      scope: String.raw`The cards are Kenneth Wallis’s transcription of Galton’s worksheets. Galton printed slightly different numbers: median 1,207 lb, ox 1,198 lb, error 9 lb or 0.8%. Wallis traced all three to slips. Galton did not praise the average: they defended the median, since any other value is voted too low or too high by a majority, and gave the mean (1,197) only in answer to a letter.

Who guessed is not known. F. H. Perry-Coste suspected that most were butchers and farmers, an expert crowd; Galton replied that many non-experts had certainly competed, but had no figures. Groups are drawn with replacement. The third mode is a thought experiment: the shared error is assumed to be normally distributed, and nothing in Galton’s data tells its size.`,
      viz: oxViz,
    },
    {
      num: '7.2', kind: 'Theorem', name: 'The diversity prediction theorem',
      deps: ['soc-7.1'], see: ['stat-3.2', 'soc-7.6', 'soc-3.5'], tags: ['diversity', 'variance', 'identity'], credit: 'Krogh & Vedelsby, 1995 (for ensembles of networks); the name is Scott Page’s',
      refs: ['E&K §22.3', 'Krogh & Vedelsby, Neural Network Ensembles, Cross Validation, and Active Learning, NIPS 7, 1995, 231–238', 'Romaniega, arXiv 2307.04709v3, 2025, Appendix C', 'Page, The Difference, 2007 (not read; known from later papers)'],
      links: { ensembles: 'https://papers.nips.cc/paper/1001-neural-network-ensembles-cross-validation-and-active-learning.pdf', criticism: 'https://arxiv.org/pdf/2307.04709v3', data: 'https://warwick.ac.uk/fac/soc/economics/staff/kfwallis/publications' },
      statement: String.raw`Let $x_1,\dots,x_n$ be any numbers, $\bar x$ their mean, and $T$ any “truth”. Then
$$\begin{aligned}\underbrace{(\bar x-T)^2}_{\text{crowd error}}={}&\underbrace{\frac1n\sum_i(x_i-T)^2}_{\text{average error}}\\&-\underbrace{\frac1n\sum_i(x_i-\bar x)^2}_{\text{diversity}}.\end{aligned}$$
It is exact for every list of guesses. No independence, no fairness and no large $n$ is needed. The same holds with weights $w_i\ge0$ that add up to 1, if all three averages use them.

So the crowd’s mean is never worse than the average member in squared error, and it is better unless all guesses are equal. It may still be worse than **most** members, and than the best one.`,
      idea: String.raw`Write $x_i-T=(x_i-\bar x)+(\bar x-T)$ and square. The cross term is $2(\bar x-T)\sum_i(x_i-\bar x)$, and deviations from the mean add up to zero. This is Pythagoras’ theorem: crowd error and spread are the legs of a right triangle, and a member’s typical error is the hypotenuse.

The formula does **not** say that more diversity makes a crowd better, because the same guesses enter both terms on the right. Krogh and Vedelsby state the condition: more diversity helps if individual errors do not grow. In an example of Romaniega’s with two guesses, diversity rises from 0.04 to 0.14 while the crowd’s squared error rises from 0.0025 to 0.1056.`,
      caption: String.raw`**Drag the guesses,** or the truth: the red and purple squares together always equal the blue one. Then use the median, or divide by $n-1$, and the rule fails. **Add diversity** in three ways. Pushing everybody away from the mean gains nothing; one wilder guess makes this crowd worse; only errors of the same size on the other side of the truth pay. **Galton’s cards:** move the supposed weight. The diversity never changes, and for many weights more than half of the cards beat the crowd.`,
      scope: String.raw`This is arithmetic, not evidence about people. It is the split into bias and variance of 3.2 in the statistics collection, applied to one list of numbers. It holds for squared errors and the mean only: with absolute errors, or with the median, there is no such equality. Diversity must be divided by $n$, not $n-1$.

The six and the ten guesses are made up. For the 787 cards of 7.1 the rule reads $0.0839=5408.2160-5408.1321$ in lb²; with the misprinted weight 1,198 lb it is $1.6633=5409.7954-5408.1321$. Romaniega criticises loose statements of the theorem in a lecture by Page, and adds that Page states its limits correctly in a later book.`,
      viz: diversityViz,
    },
    {
      num: '7.3', kind: 'Phenomenon', name: 'Social influence undermines crowd wisdom',
      deps: ['soc-7.2', 'soc-5.4'], see: ['soc-3.4', 'soc-3.5', 'polsci-5.5'], tags: ['social influence', 'wisdom of crowds', 'disputed'], credit: 'Lorenz, Rauhut, Schweitzer & Helbing, 2011',
      refs: ['E&K §16.7 (background; not read for this lesson)', 'Lorenz et al., PNAS 108, 2011, 9020–9025', 'Farrell, PNAS 108, 2011, E625, and the reply by Rauhut et al., E626', 'Becker, Brackbill & Centola, PNAS 114, 2017, E5070–E5076', 'Almaatouq et al., Scientific Reports 12, 2022, 16546', 'Mavrodiev, Tessone & Schweitzer, arXiv 1204.3463, 2012'],
      links: { experiment: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3107299/', farrell: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3169111/', reply: 'https://sg-dev.github.io/legacy-website/media/publication_files/PNAS-2011-Rauhut-E626.pdf', networks: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5495222/', reanalysis: 'https://www.ebi.ac.uk/europepmc/webservices/rest/PMC9530231/fullTextXML', model: 'https://arxiv.org/pdf/1204.3463' },
      statement: String.raw`Lorenz and colleagues asked 144 students six factual questions, in groups of twelve, five rounds each. Some groups were shown nothing, some the average of the last round, some all guesses. For guesses $x_i$ and truth $T$ the measures, on $y_i=\ln(x_i/T)$, were collective error and diversity:
$$\begin{aligned}\text{coll. error}&=\bar y^{\,2},\\ \text{diversity}&=\tfrac1n\textstyle\sum_i(y_i-\bar y)^2.\end{aligned}$$
With social information **diversity fell strongly**, the truth became less central among the guesses, and people grew more confident. **Collective error did not change significantly**; it even declined slightly. “Undermines” means this: the group agrees more without knowing more. Whether influence harms a crowd’s answer in general is disputed.`,
      idea: String.raw`By 7.2, equal collective error with less diversity means that each person’s error fell. Farrell stressed this gain; the authors replied that their claim was about groups. Farrell also objected to the measure of how central the truth is: it rewards a wide scatter of guesses, so it can fall while the crowd’s answer improves.

Let everybody move part of the way to the arithmetic mean, the number shown. That mean stays put, but the geometric mean, $e^{\bar y}T$, climbs toward it. A crowd that starts too low by clearly more than half the climb gets better, any other gets worse. In all six questions the geometric mean began too low, at 0.45 to 0.88 of the truth. The authors explain the slight decline in this way. Our simple rule cannot confirm it: the real guesses were so widely spread that the climb overshoots (see the limits below).

In a network the mean can move too. If each person keeps a share $a_i$ of the own guess and takes the rest from the neighbours, people with large $a_i$ count for more. If they are also the accurate ones, the mean usually improves; it need not if it already lay close to the truth.`,
      caption: String.raw`**Show them the average:** the red bars are collective error, the purple ones diversity. At first the error hardly changes, because we chose the settings so. Move the start and see the verdict turn; start at 0.45 and watch the truth become less central although the crowd improves. Raise the spread: more of the gold band falls on the harmful side. Then measure on raw numbers: the same people, and no change at all in the crowd’s error. **Who holds firm?** Let accurate people hold firmer and compare with the measured changes (black dots). Then let all listen to one hub. **One loud voice:** raise the spread. The loud voice is then closer more often and its median miss is smaller; judge by the root-mean-square miss, which punishes rare huge errors, and it loses.`,
      scope: String.raw`All people here are simulated, with lognormal guesses; the raw answers of the experiment were not available to us. How far people move is our assumption, and we do not model the groups that saw all guesses.

**The first model does not reproduce the experiment.** If the first guesses were lognormal, the published arithmetic and geometric means imply spreads of about 1.5 to 2.5 on logs (computed here); the arithmetic means were 1.6 to 14.6 times the truth. At those spreads our rule makes collective error grow in at least four of the six questions, even if people move only 5% of the way each time. The experiment found no significant change, so its people did not simply follow this rule. The opening settings lie inside the real ranges and were picked to leave the error almost unchanged; they are not a fit.

**The dispute.** Becker, Brackbill and Centola (1,040 people in networks of 40, plus 320 controls) found that spread fell by 43%, but the error of the mean also fell, by 10%, and that of the median by 12%, if everybody had equally many neighbours. With one hub the error of the mean fell by 43% when the hub pulled toward the truth and rose by 19% when it pulled away. They consider small-group studies such as Lorenz’s too weak statistically to show the gain. Questions and measures differed as well. Almaatouq and colleagues reanalysed four experiments (2,885 people) and found no network best everywhere: it depends on the shape of the first guesses. Their measure is how often a crowd is closer, and they say that the choice of measure matters.

Our four settings can be tuned to the four changes measured without a hub, so that agreement is weak evidence. With the same settings the model misses the median in hub networks. Taking turns to answer is another process: see 5.4 for cascades, and 3.4 for repeated averaging.`,
      viz: influenceViz,
    },
  ],
};
