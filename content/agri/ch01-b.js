// Agriculture and Food, chapter 1, part b: 1.5–1.7. Views in ch01b.viz.js, models in ch01b.model.shared.js, data in ch01b.data.shared.js.
import { calendarViz, sizeViz, womenViz } from './ch01b.viz.js';

const VF = (n) => `Villalobos & Fereres ch. ${n} (syllabus guide; not read for this page)`;

export default {
  collection: 'agri', chapter: 1,
  items: [
    {
      num: '1.5', kind: 'Concept', name: 'How much of the world’s food do women grow?',
      deps: ['agri-1.4'], tags: ['women in farming', 'measurement', 'time use'],
      refs: ['Doss 2014, in Gender in Agriculture (syllabus guide; not read for this page)', 'Palacios-Lopez, Christiaensen & Kilic 2015, World Bank WPS7282', 'FAO 2011, The State of Food and Agriculture 2010–11, chapter 2', 'FAO 2023, The status of women in agrifood systems (summary and parts of chapter 2)', 'FAOSTAT: World Census of Agriculture; Employment Indicators'],
      links: { 'labour surveys': 'https://openknowledge.worldbank.org/bitstreams/573c12e7-268c-5829-86f5-61f28fbf07b2/download', 'FAO 2011': 'https://www.fao.org/4/i2050e/i2050e.pdf', 'FAO 2023': 'https://www.fao.org/3/cc5343en/cc5343en.pdf', 'holders by sex': 'https://www.fao.org/faostat/en/#data/WCAD', 'workers by sex': 'https://www.fao.org/faostat/en/#data/OEA' },
      statement: String.raw`A share has no value until two things are chosen: **what is counted**, and **whose it is**. Let plot $i$ have the weight $w_i$ (kilograms, energy or simply 1), and let $p_i$ be the woman’s part of it, from 0 to 1. Her share of the harvest is
$$S=\frac{\sum_i w_i\,p_i}{\sum_i w_i}.$$
Hours of work can be measured. Food “grown by” somebody can only be **assigned**, by a rule for $p_i$: who worked, who holds the plot, who decides, who sells. If one person does all four on every plot, all four rules give the same $S$. If people farm together, the rules can give very different shares of one harvest.
The famous “60 to 80 per cent” was a statement about labour in Africa, printed in 1972 without data. Surveys in six African countries find that women give 24% to 56% of the hours in crops, 40% on average.`,
      idea: String.raw`Work, land, decisions and money come from different people on the same plot. A sack of maize carries no mark that says which part came from the hoe and which from the land. So “grown by women” is not hidden in the harvest, waiting to be found. It follows from the rule.
Hours, workers and holders are three further quantities, each with its own unit. In Niger women give 24% of the hours of crop work, are 48% of the farm workers in a modelled estimate, and were 7% of the holders in the census of 2004–2008. None of the three contradicts the others.
The rule of counting can move a figure by itself. The United States census showed 24% women among holders in 2017 and 36% in 2022; FAOSTAT notes that the later count takes up to four holders for each farm.`,
      caption: String.raw`**One harvest, many answers:** the diary is invented. We chose that the woman does most of the work in it; in the six surveyed countries women give 24% to 56% of the hours. It opens with “who holds the plot”. Go through the other rules and watch the teal part of the tiles, then change the unit. Can you reach 80%? Can you get below 10% without changing one line of the diary? (For “holds” and “decides” you must also say what a plot run by both is worth.) Then choose “one person per plot”: the four rules fall on one line.
**Test a claim:** it opens with the sentence of 1972. No source here gives hours for all of Africa, so try “six African countries”, then Uganda, then Niger. Move the two limits until the claim holds. A wide range holds almost anywhere and says little. Then ask for “food grown”: the column is empty for every place.
**Follow the sentence:** choose two years, mark what changed, and check. Try 1972 with 1991, and 1972 with 2011.`,
      scope: String.raw`**Who disputes what.** Palacios-Lopez and co-authors trace the 60–80% to a sentence of the UN Economic Commission for Africa and find 40% in six countries. FAO wrote in 2011 that time-use surveys and labour statistics do “not support this general statement, although women do comprise over 60 percent of the agricultural labour force in some countries”; it cites time shares from about 30% in The Gambia to 60–80% in parts of Cameroon. Researchers it names also hold that labour statistics count too little of women’s work.
**Not in these figures:** processing, cooking, care, water and animals. A lower share of crop hours does not mean fewer hours of work in all. The 40% is no world figure: it covers crops in six countries, 2009–2011.
**Data.** Hours: World Bank WPS7282, Table 1 (CC BY 3.0 IGO). Workers: modelled ILO estimates for 2024; holders: World Census of Agriculture, each with its year; both from FAOSTAT (CC BY 4.0). The sentences of 1972 to 1995 were read as quoted in WPS7282, not in the originals; they are shortened here in our words. The text of 1991 holds two claims, both on the page: 60–80% of the food in developing countries, and 50% of the world’s food. That one text copied another is not shown.
**The diary** has two adults and no hired help, and its figures were chosen by us. That the woman does most of the work in it is part of the invention, not a finding.`,
      viz: womenViz,
    },
    {
      num: '1.6', kind: 'Method', name: 'Building a farming calendar',
      deps: ['climate-1.8'], tags: ['growing season', 'water balance', 'hungry season'],
      refs: [VF(16), 'Penn State GEOG 3 Section 2 (syllabus guide; not read for this page)', 'FAO, Agro-ecological zones, length of growing period', 'Allen and others 1998, FAO Irrigation and Drainage Paper 56, chapters 3 and 6', 'WMO Climatological Standard Normals 1991–2020', 'FAO Crop Calendar (Niger, Peru, Pakistan)'],
      links: { 'length of growing period': 'https://www.fao.org/4/t8300e/t8300e05.htm', 'evapotranspiration': 'https://www.fao.org/4/x0490e/x0490e07.htm', 'crop coefficients': 'https://www.fao.org/4/x0490e/x0490e0b.htm', 'climate normals': 'https://www.ncei.noaa.gov/data/oceans/archive/arc0216/0253808/6.6/data/0-data/data-composite-primary-parameters/wmo_normals_9120_PRCP.csv', 'crop calendar': 'https://api-cropcalendar.apps.fao.org/api/v1/countries/NE/cropCalendar?language=en', 'Nigeria, food situation': 'https://www.fao.org/giews/countrybrief/country.jsp?code=NGA' },
      statement: String.raw`Let $P$ be the rain and $ET_0$ the water that a well-watered grass cover would lose in the same time. For a **rain-fed** crop, FAO’s study of agro-ecological zones counts a day into the growing period when
$$P>\tfrac12\,ET_0,$$
adds the days on which the crop can live on water stored in the soil (up to 100 mm), and takes away the days that are too cold (for wheat in North Africa, a mean below about 6.5 °C). A crop fits if the period is at least as long as the crop needs.
The calendar must also carry people from one harvest to the next. In a year that repeats itself, count food in months of full need. With a harvest $H\le12$ and losses $L$ in the store, the food missing is
$$M=12-H+L.$$`,
      idea: String.raw`A young crop covers little ground and needs much less water than $ET_0$, so half of it is a rough sign that sowing can start. When the rain falls below that line, the soil goes on giving for a while.
The second view keeps the books day by day: rain and irrigation come in, the crop takes what it needs or what there is, the soil holds 100 mm, and the rest runs off. Comparing the best sowing date with a published calendar is a real test, because the balance knows nothing of those dates.
The last rule is a budget. Whatever is eaten or lost must have been harvested. Moving part of the harvest to an earlier month moves the hungry weeks and shortens storage. It does not create food.`,
      caption: String.raw`**Find the season:** the outer ring is green where the rain passes the line. In Kano it is June to September. Raise the soil store to 100 mm and three weeks are added. Go to Cusco: November fails by a hair, with 71.1 mm against 72.05 needed. Set the line to 0.49 and the season is a month longer. A hard limit makes such jumps. Set it back to 0.50 and take Ludhiana with 45 mm of irrigation: now winter is open too. In Sapporo, without irrigation, cold and not drought sets the season; lower the temperature limit to see it.
**Slide the sowing date:** drag the gold point or use the slider, then press the button. The best date for sorghum falls in FAO’s sowing window. But with 120 days in the field it is ripe four weeks before FAO’s harvest window opens. Let the rains start 30 days later and see what the same date gives. Set that back to 0 and take wheat in Ludhiana. The balance alone would sow at the start of June, before the rains; it knows nothing of heat or of the crop’s cold needs. Move to 1 November, in FAO’s sowing window: about half the water. Add 45 mm of irrigation a month and the balance has all the water it asks for.
**The hungry months:** a harvest of 9 months leaves 3 hungry ones. Add losses, then an early crop, then small meals, and compare the missing food.`,
      scope: String.raw`**A drawing from monthly means, not advice for any place.** Means hide late starts, dry spells and floods. The rain of a month is spread evenly over its days, so seasons begin and end at month limits.
**The rule** was made for developing countries; using it for Sapporo is our extension. $ET_0$ is our calculation with the Hargreaves formula of FAO Paper 56. The Cusco station is Granja Kcayra, 3,214 m high. The normals (WMO, 1991–2020) are a short extract; we found no licence text for them.
**The balance** uses crop coefficients of Paper 56 (for quinoa and wheat those of cereals), our choice of days in the field, and soil that loses 0.3 of $ET_0$ before sowing. It leaves out heat, frost, day length, pests, labour and prices.
**The calendar** (read December 2026) has no India and no Japan. For Ludhiana we use Central Punjab in Pakistan, whose entry says that irrigation is applied. Whether Maradi lies in FAO’s Sahel zone was not checked. FAO’s sowing windows here fill 45 to 91 days of the year, so a hit is weak evidence. The harvest date follows from our choice of days in the field, not from the balance.
**Hunger** has more causes than the calendar. FAO’s brief for Nigeria expected 17% of the analysed people to be in acute food insecurity in the lean season of June to August 2026, and it names conflict and prices too. The store here belongs to an invented household without market, wages, wild food, animals or help.`,
      viz: calendarViz,
    },
    {
      num: '1.7', kind: 'Hypothesis', name: 'Do small farms yield more? (contested)',
      deps: ['agri-1.4', 'stat-1.2', 'stat-12.17'], tags: ['farm size', 'measurement error', 'yield'],
      credit: 'Chayanov (1926, Russia) and Sen (1962, India), as cited by Desiere 2016',
      refs: ['Gourlay et al. 2019, Journal of Development Economics 141 (not read; the working paper of 2017 was used)', VF(32), 'Gourlay, Kilic & Lobell 2017, World Bank WPS8192', 'Desiere & Jolliffe 2017, World Bank WPS8134 (abstract and introduction)', 'Desiere 2016, conference paper (abstract and introduction)', 'Aragón, Restuccia & Rud 2019, NBER Working Paper 26331 (abstract)'],
      links: { 'Uganda experiment': 'https://documents1.worldbank.org/curated/en/242721505231101959/pdf/WPS8192.pdf', 'Ethiopia, working paper': 'https://openknowledge.worldbank.org/bitstreams/92b35d22-739b-54c1-8a0a-1f27964145f6/download', 'measurement error': 'https://ageconsearch.umn.edu/record/246971/files/307.%20Measuring%20the%20IR.pdf', 'yield as a yardstick': 'https://www.nber.org/papers/w26331' },
      statement: String.raw`Let $A$ be the area of a plot and $Y$ its harvest per hectare. The **inverse size relation** says that in
$$\ln Y=a+b\,\ln A+\text{chance}$$
the slope $b$ is below 0. Three claims hide in it: about plots or about whole farms; about yield or about the output of all land, work and money together; inside one village or between countries.
A slope can also come from the pen. If the harvest is reported from memory and pulled by a part $p$ towards one usual amount (on the log scale), the slope that is found is
$$b'=(1+b)(1-p)-1,$$
so with $b=0$ it is $-p$. If the area is guessed with an independent error of variance $s^2$, and $v$ is the variance of $\ln A$, then on average
$$b'\approx(1+b)\,\frac{v}{v+s^2}-1.$$`,
      idea: String.raw`Yield is harvest divided by area. Whoever reports nearly the same harvest for every plot gives the small plot a high yield and the large one a low yield. An error in the area works through the division too: a plot written down too small looks fertile and small at once.
Fair rounding is different. Its errors go both ways, and as long as the sack is not larger than the smallest harvests they cancel. Rounding up does not cancel, and weighs most on small harvests: from 1.5 to 2 sacks adds 33%, from 11.5 to 12 only 4%.
There may be real causes as well. A family with little land may put more days into each hectare. Yield per hectare then falls with size while yield per day of work rises, so the two yardsticks name different winners.`,
      caption: String.raw`**Measure forty farms:** the farms are invented and their true yield has no link with size. Weigh everything: slope near 0. Try the nearest sack of 50 kg: still none on average. Round up: a weak slope, and the true 0 lies at the very edge of what 1,000 villages show. Then take “from memory” at 70%: about −0.7, although nothing in the fields has changed. Go back to weighing and guess the area by eye. Last, return to GPS, set a true slope of −0.20 and see how well forty farms can show it, by scale and by one sample square.
**Causes in the field:** a rim of 2 m that yields 1.5 times the inside gives a slope of only −0.03. Raise the extra work on small plots to 0.5 and compare the green line with the blue one.
**Uganda:** all areas came from GPS. Press the two buttons and compare the gaps in the four blue rows. Then look for a mixture that does better than either.`,
      scope: String.raw`**Still open.** Gourlay, Kilic and Lobell conclude that in Uganda the relation comes from reported harvests; Desiere and Jolliffe find the same pattern in Ethiopia. Carletto and co-authors, as cited there, find that it stays after areas are measured by GPS in several countries. Bevis and Barrett hold that richer plot edges explain it; Gourlay’s team finds no such edge effect. Others point to family labour and missing markets for land and work. Aragón, Restuccia and Rud argue that yield is the wrong yardstick: farm productivity can rise with size while yield falls.
**What the Uganda rows are.** Plots of maize, not whole farms; 440 households in 2015, with 240 reports and 200 whole harvests in 2016. The slopes come from regressions with many controls, and the paper’s table prints no error bars. The sample square of 2016 differs from 0 at the 5% level, the satellite slope only at 10%, the whole plot not at all. Weighed squares are not the full truth either: in 2016 they gave 731 kg/ha, whole plots 665.
**The model** has areas from 0.05 to 2 ha, a true mean yield near 1,000 kg/ha, chance of 0.3 on the log scale, and a usual harvest of 300 kg. Pulling reports to 300 kg does not explain why reports in Uganda were also 2.5 times the cuts on average. The two buttons use values we fitted to the farmers’ reports (a pull of 72%, a true slope of −0.70), so agreement in the two orange rows is built in. Only the four blue rows test the two stories. A pull that fits is a possible story, not a proof. None of this speaks about farms of 1,000 ha.
Data: World Bank WPS8192, Tables 2 to 4 (CC BY 3.0 IGO).`,
      viz: sizeViz,
    },
  ],
};
