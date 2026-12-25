// Film, Theatre and Dance, chapter 1, part c: 1.8 to 1.10. Views in ch01c.viz.js, models in ch01c.model.shared.js, data in ch01c.data.shared.js.
import { applauseViz, craftsViz, costsViz } from './ch01c.viz.js';

export default {
  collection: 'film', chapter: 1,
  items: [
    {
      num: '1.8', kind: 'Paper', name: 'The dynamics of audience applause',
      paper: { authors: 'Richard P. Mann, Jolyon Faria, David J. T. Sumpter and Jens Krause', year: 2013, title: 'The dynamics of audience applause', venue: 'Journal of the Royal Society Interface 10 (85): 20130466', doi: '10.1098/rsif.2013.0466' },
      introduces: [], deps: ['soc-6.7', 'soc-1.6'], see: ['algo-12.6', 'mathbio-7.1'], tags: ['audience', 'applause', 'social contagion'],
      credit: 'Richard P. Mann, Jolyon Faria, David J. T. Sumpter and Jens Krause, 2013',
      refs: ['Mann, Faria, Sumpter & Krause 2013 (main text read; its displayed equations and the supplement were not seen)', 'Néda and others 2000, The sound of many hands clapping (for clapping in step)'],
      links: { 'the paper': 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4043176/', 'clapping in step': 'https://arxiv.org/abs/cond-mat/0003001' },
      statement: String.raw`At Leeds in March 2009, 107 students in six groups each heard two short talks and were filmed; 104 of them clapped. The rules that fitted best are social, both for starting and for stopping.
**Starting.** If $k$ of $N$ people have begun, each silent person begins at the rate
$$\lambda\,\frac kN,\qquad \lambda=2.15\pm0.15\ \text{per second}.$$
**Stopping.** After clap number $n$ a person stops with probability
$$0.63\,\frac{R}{N}+0.05\,\frac{n}{n_{\max}},$$
where $R$ people have stopped and $n_{\max}$ is the largest number of claps seen.
Adding where people sat did not improve the fit. The same rules, run again, give short and long applause for the same talk. So for talks that are **liked equally**, length is mostly luck.`,
      idea: String.raw`Silent people start at the total rate $\lambda k(N-k)/N$: slow with one clapper, fast in the middle, slow for the last few. Adding the waiting times gives the mean from the first to the last starter,
$$\begin{aligned}&\sum_{k=1}^{N-1}\frac{N}{\lambda k(N-k)}\\&\quad=\frac{2}{\lambda}\Big(1+\tfrac12+\dots+\tfrac1{N-1}\Big).\end{aligned}$$
For $N=20$ that is 3.30 s. It grows only like a logarithm of $N$. There is no critical mass (soc-1.6): one clapper is enough.
A purely social rule could never end, as somebody must stop first. The small second term does that, and then stopping spreads as well. When the first person happens to stop is mostly chance, and the others follow. That is why the length varies so much.
Clapping **in step** (soc-6.7) is another matter: there people match their rhythm. Here each keeps an own pace of about 0.28 s.`,
      caption: String.raw`**One applause:** each row is a person, each tick a clap. Move the moment, or play it. Then press “The same talk again” several times and compare the bars: nothing has changed but chance. Now let people start by the neighbours they see, and raise the number of people to 60: the start creeps through the room. Last, let nobody heed the others when stopping: the applause drags on.
**Against the experiment:** the choices are kept, so first set both cues back to “everybody heard”. All three means now agree with Leeds. Try neighbours for the start: the first row fails. Then try the own clock for the start. The first two rows agree as well as before, and a larger number of claps, about 70, mends the third. Only the course at the right gives it away: many begin at once, while the Leeds students began slowly and then quickly. Right means do not prove a rule.
**Two talks:** here B is really liked more. With one audience each, the longer applause is a weak sign. Raise the number of audiences, or switch off “people heed the others”, and it becomes a good one.`,
      scope: String.raw`**The experiment** was small: 12 applauses, groups of 13 to 20, one room of 10 × 12 m, and the students had been **told to applaud**. Nobody varied how good the talks were, so it does not show that quality never matters. Nor does it speak about a hall of 2,000.
**Everybody heard** is the authors’ reading of the cue; loudness was not varied. People also differ: who started early after the first talk tended to do so after the second.
**Our program.** In it everybody claps, while three of the 107 students did not. The rates and the times between claps are the paper’s. Its $n_{\max}$ was not found. We take 45, because the length then fits; that agreement is built in. The measured means come from the same data as the rates, so this is a check of consistency, not a prediction. Our neighbours sit left, right, in front and behind; the authors’ neighbour rule may differ. “Half and half” passes all three rows as well; the paper, which compared every single start and not only means, found that adding the neighbours made its data less probable. The own clock runs at half the rate, which gives the same mean on purpose. The paper also tests a rule with a tipping point; it is not offered here.
**“Liked more”** is our invention: the own wish to stop shrinks by that factor. It is not from the paper. That view always uses 20 people, 45 claps and a start by hearing. Twelve applauses came from only six groups, so the true errors may be larger than those printed.`,
      viz: applauseViz,
    },
    {
      num: '1.9', kind: 'Model', name: 'Who makes a show: the network of crafts',
      deps: ['film-1.1'], see: ['algo-8.11', 'bioinf-2.3'], tags: ['stagecraft', 'networks', 'critical path'],
      credit: 'Standard results on scheduling; the production is invented for this page',
      refs: ['#TheatreAppreciation Part II (ch. 2.1 read)', 'Theatrical Worlds Part Two (pp. 64 and 78 read)'],
      links: { 'who does what': 'https://human.libretexts.org/Bookshelves/Theater_Film_and_Storytelling/Theatre_Appreciation_(Pipino)/02%3A_Professionals_in_the_Theatre_-_Who_Does_What/2.01%3A_Introduction_to_Professionals_in_the_Theatre-_Who_Does_What', 'Theatrical Worlds': 'https://oerrepository.ntt.edu.vn/bitstreams/c672fde5-08ec-44dc-998b-3071b35c27af/download' },
      statement: String.raw`Split a production into tasks. Task $j$ takes $d_j$ days and needs some tasks to be finished first; no task may need itself through a loop. With hands enough, its earliest end is
$$e_j=d_j+\max_{i\text{ before }j}e_i ,$$
so the day of opening $D$ is the length of the **longest chain**. A task’s **slack** $s_j$ is how late it may end while $D$ stays. If that task alone is $x$ days late, the opening moves by
$$\max(0,\;x-s_j).$$
Many tasks may wait for one task and yet leave it with slack.
If one person has several tasks, they also queue for that person, and the opening can only come later or stay. If a handover between people costs time, sharing roles saves some of it. Which effect wins depends on the price of a handover.`,
      idea: String.raw`Follow any chain of tasks: the opening cannot come before its days are used up. And if every task starts as soon as it may, some chain has no gap, so the longest one decides. In the invented show it is concept 5, casting 6, rehearsal 20, prompt book 2, cue sheet 2, technical rehearsal 3, dress rehearsal 2 and opening 1: **41 days**.
A late task and a missing person are different questions. A delay is a number, and slack may swallow it. Without a worker a task has no end at all, and everything after it waits until somebody takes over.
With one person for each role the crew cannot build costumes and set at the same time, and the best plan needs 46 days. One person for everything needs the sum, 96. That is 50 days more. Some of them come back if each of the 15 handovers costs time.`,
      caption: String.raw`**One late decision:** the set design starts 5 days late and the opening does not move: its slack is just used up. Make it 6. Then choose the casting: every day counts. The right plot shows the law for the task chosen: flat, then rising by one day a day. The set design has more tasks waiting for it than the prompt book, but the prompt book has no slack.
**One person gone:** take out the dramaturg, whose one task has slack. No opening follows, although the first drawing stays in one piece. Let somebody take over, first the director, then the crew, and compare the days.
**Shared roles:** a person with several roles has one row for each, in the order of the names. Three roles in one person need 56 days, one person for each role 46. Raise the days lost at each handover: at 5 both open on the same day, and at 8 the company that shares is ahead. Set the cost back to 0, press “One person for each role” and choose “first ready, first done”: the crew builds in the wrong order, and 46 becomes 48.`,
      scope: String.raw`**Invented.** The 15 tasks, their days and their links are ours. No study of real companies as networks was searched for. The jobs of stage manager, dramaturg and technical crew follow an open textbook, which itself says that the list depends on the production; titles differ between houses.
**Not the only way to work.** Here one director’s concept comes first. Theatrical Worlds calls directing as a separate job relatively recent: earlier a playwright or a leading actor often led the preparation. It also says that the director hands the show to the stage manager once it opens. So the network itself changes. Other companies devise together, and a dramaturg with slack is not an unimportant one.
**The law** needs fixed times, no loop and, for the 41 days, hands enough. A real delay may be made up by working faster, and rehearsals often send designers back to change something: a loop, which this model cannot hold.
**Shared roles:** each person does one task at a time without a break. The best plan comes from a complete search of this small case. A person is taken to be as fast in every craft; that is generous. The days lost at a handover are for you to set, not measured.`,
      viz: craftsViz,
    },
    {
      num: '1.10', kind: 'Paper', name: 'On the Performing Arts: Their Economic Problems',
      paper: { authors: 'William J. Baumol and William G. Bowen', year: 1965, title: 'On the Performing Arts: The Anatomy of Their Economic Problems', venue: 'American Economic Review 55 (1/2): 495–502', url: 'https://www.jstor.org/stable/1816292' },
      introduces: [], deps: ['film-1.9'], see: ['macro-3.13'], tags: ['cost disease', 'economics of the arts', 'productivity'],
      credit: 'William J. Baumol and William G. Bowen, 1965',
      refs: ['Baumol & Bowen 1965 (not read; known from the opening of Eric Drott’s article of 2022, linked here)', 'Interview with William J. Baumol, Harmony (reposted 2007)', 'Luksetich, Orchestras, in A Handbook of Cultural Economics, pp. 349–351 (also for Hansmann 1981, Throsby 1994 and Felton 1994–5, not read)', 'TIME 1966, report on the book Performing Arts: The Economic Dilemma', 'Cowen 1996, Why I do not believe in the cost-disease (title only)'],
      links: { 'article of 2022 (opening)': 'https://www.cambridge.org/core/product/1FAB3067FFB40A9833227199A7DBE03E', 'interview with Baumol': 'https://iml.esm.rochester.edu/polyphonic-archive/article/symphony-orchestra-economics-the-fundamental-challenge/index.html', 'handbook chapter': 'https://repub.eur.nl/pub/795/TOWSE%20EBOOK_pages0361-0367.pdf', 'TIME 1966': 'https://content.time.com/time/magazine/article/0,9171,836598,00.html', 'Cowen 1996': 'https://ideas.repec.org/a/kap/jculte/v20y1996i3p207-214.html', 'output per hour': 'https://ourworldindata.org/grapher/labor-productivity-per-hour-pennworldtable', 'Philharmonic data': 'https://github.com/nyphilarchive/PerformanceHistory' },
      statement: String.raw`Split the economy in two. In one part, output per hour grows by a rate $g$ a year. In the other, live performance, a quartet needs four players for the same minutes as ever. Assume that people can change jobs, so that **wages rise together**, at the same rate $g$, and that prices as a whole are stable. Then after $t$ years the labour cost of a ware is unchanged, while that of a show has grown:
$$\frac{C_{\text{show}}(t)}{C_{\text{ware}}(t)}=\Big(\frac{1+g}{1+p}\Big)^{t}.$$
Here $p$ is the growth of output per hour in the show itself, taken as 0. This is called the **cost disease**. It says that the show becomes dearer *compared with other things*.
It does **not** say that there must be a growing gap in the budget. The gap is cost minus income, and it depends on how fast income grows.`,
      idea: String.raw`A factory pays higher wages out of higher output. A quartet cannot: twice as fast is not the same piece. Its cost must follow the wages of people elsewhere. The cause is that the rest of the economy gets **richer**, not that the players waste time.
In the United States output per hour grew 3.87 times from 1950 to 2023, or 1.87% a year. If wages follow, a play with the same cast and hours costs 3.87 times as much labour, in stable prices. That is the model’s value, not a measured theatre cost.
But the audience earns more, too. If ticket income grows as fast as wages, the gap stays the same **share** of the cost, and a seat costs a worker the same hours as before.
Another reason for a gap needs no growth at all. Rehearsal, set and costumes cost the same for ten shows as for a hundred. If only a few evenings sell, tickets may not cover them. In the handbook, Hansmann is reported for this view.`,
      caption: String.raw`**Two kinds of work:** move the years and watch the hours at the left and the costs at the right. Then break the assumptions one by one: let wages follow only half of the growth. The quartet’s cost rises less, but so does the ware’s, and against the ware the quartet is still 3.87 times as dear. Then let output in the show grow by 1.9% a year as well: the difference is gone, or nearly.
**The gap:** at the start cost 100 is just covered by tickets 80 and support 20. Raise the growth of ticket income to 2% and let support grow with wages: the gap is closed for good. Now set wages and ticket growth to 0 and give only 20 shows: a gap without any growth. The right plot tells how many shows would cover it.
**Ways out?** *Film the show:* technical costs fall, so the film gets cheap, until live labour is most of what is left and the cost turns up again, in year 31. Look at the income, too: the film is short in the first years; from year 3 on the income stays above the cost here. Let it fall by 5% a year: short at first, a little left over from year 7, and short again from year 25 on. *Give more concerts:* the orange line is what rising pay asks for. Start in 1951: the orchestra keeps up in 26 of 73 later seasons, the last in 1978. Start in 1900, with only 16 concerts: it is above the line in 114 of 124, the last in 2017. Now try 1950: one exceptional season of 242 concerts, and all later ones fall short. So the start year matters.`,
      scope: String.raw`**The paper was not read.** Its argument is taken from the opening of an article by Eric Drott (2022), which calls the assumptions “useful fictions” and the one on wages “problematic”, and from an interview with Baumol.
**What came after is disputed.** The handbook reports that Throsby (1994) found that changes in production, higher demand and more income from other sources had stopped deficits from rising steadily, and that Felton (1994–5) found orchestras overcoming temporary deficits with more kinds of concerts. Baumol, in the interview, holds that the disease goes on and that the help of the mass media is temporary. Cowen rejects the idea; we know only the title.
**Live work is not frozen:** lighting desks, amplification, travel and larger halls help. Changes in quality are not counted.
**Our numbers.** In the gap, 40% of the cost of a show at 50 shows is preparation. For the film, income starts at 80. The other starting values and rates are on the sliders. All are invented.
**Data.** Output per hour is for the whole economy, live arts included. The concerts are of all types, for this orchestra only, without those it had merged with; 2019–20 and 2020–21 were cut by the pandemic. The line assumes the same number of paid players and weeks, which was not so. It measures no real pay.`,
      viz: costsViz,
    },
  ],
};
